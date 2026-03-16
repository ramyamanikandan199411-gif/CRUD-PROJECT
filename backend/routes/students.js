const express = require('express');
const Student = require('../models/Student');
const { auth } = require('../middleware/auth');
const { validate, itemSchemas } = require('../middleware/validation');
const { io } = require('../index');

const router = express.Router();

// Get all students with pagination, search, and filters
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const status = req.query.status || '';
    const department = req.query.department || '';

    let query = {};

    if (search) {
      query.$or = [
        { 'user.firstName': new RegExp(search, 'i') },
        { 'user.lastName': new RegExp(search, 'i') },
        { 'user.email': new RegExp(search, 'i') },
        { studentId: new RegExp(search, 'i') }
      ];
    }

    if (status) {
      query.status = status;
    }

    const students = await Student.find(query)
      .populate('user', 'firstName lastName email username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Student.countDocuments(query);

    res.json({
      students,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalStudents: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single student
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'firstName lastName email username phone avatar');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ student });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create student
router.post('/', auth, async (req, res) => {
  try {
    const { userId, studentId, dateOfBirth, gender, address, emergencyContact } = req.body;

    // Check if user exists and is a student
    const User = require('../models/User');
    const user = await User.findById(userId);
    if (!user || user.role !== 'student') {
      return res.status(400).json({ message: 'Invalid user or user is not a student' });
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ $or: [{ user: userId }, { studentId }] });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student already exists' });
    }

    const student = new Student({
      user: userId,
      studentId,
      dateOfBirth,
      gender,
      address,
      emergencyContact
    });

    await student.save();
    await student.populate('user', 'firstName lastName email username');

    // Emit socket event
    io.emit('studentCreated', student);

    res.status(201).json({
      message: 'Student created successfully',
      student
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update student
router.put('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check permissions (admin or the student themselves)
    if (req.user.role !== 'admin' && req.user._id.toString() !== student.user.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(student, req.body);
    await student.save();
    await student.populate('user', 'firstName lastName email username');

    // Emit socket event
    io.emit('studentUpdated', student);

    res.json({
      message: 'Student updated successfully',
      student
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete student
router.delete('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Student.findByIdAndDelete(req.params.id);

    // Emit socket event
    io.emit('studentDeleted', req.params.id);

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's enrollments
router.get('/:id/enrollments', auth, async (req, res) => {
  try {
    const Enrollment = require('../models/Enrollment');
    const enrollments = await Enrollment.find({ student: req.params.id })
      .populate('course', 'title courseCode credits instructor')
      .sort({ enrollmentDate: -1 });

    res.json({ enrollments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's grades
router.get('/:id/grades', auth, async (req, res) => {
  try {
    const Grade = require('../models/Grade');
    const grades = await Grade.find({ student: req.params.id })
      .populate('course', 'title courseCode')
      .sort({ gradedDate: -1 });

    res.json({ grades });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's attendance
router.get('/:id/attendance', auth, async (req, res) => {
  try {
    const Attendance = require('../models/Attendance');
    const attendance = await Attendance.find({ student: req.params.id })
      .populate('course', 'title courseCode')
      .sort({ date: -1 });

    res.json({ attendance });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;