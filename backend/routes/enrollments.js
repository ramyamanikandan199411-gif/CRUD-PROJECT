const express = require('express');
const Enrollment = require('../models/Enrollment');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all enrollments with filters
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const student = req.query.student || '';
    const course = req.query.course || '';
    const status = req.query.status || '';

    let query = {};

    if (student) {
      query.student = student;
    }

    if (course) {
      query.course = course;
    }

    if (status) {
      query.status = status;
    }

    const enrollments = await Enrollment.find(query)
      .populate('student', 'user')
      .populate('course', 'title courseCode credits instructor')
      .sort({ enrollmentDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Enrollment.countDocuments(query);

    res.json({
      enrollments,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalEnrollments: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single enrollment
router.get('/:id', auth, async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id)
      .populate('student', 'user')
      .populate('course', 'title courseCode credits instructor');

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    res.json({ enrollment });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update enrollment (grade, status, etc.)
router.put('/:id', auth, async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Check permissions (admin or course instructor)
    const Course = require('../models/Course');
    const course = await Course.findById(enrollment.course);

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(enrollment, req.body);
    await enrollment.save();
    await enrollment.populate('student', 'user');
    await enrollment.populate('course', 'title courseCode credits instructor');

    res.json({
      message: 'Enrollment updated successfully',
      enrollment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add note to enrollment
router.post('/:id/notes', auth, async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    const { note } = req.body;

    enrollment.notes.push({
      note,
      createdBy: req.user._id
    });

    await enrollment.save();

    res.json({
      message: 'Note added successfully',
      enrollment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's current enrollments
router.get('/student/current', auth, async (req, res) => {
  try {
    const Student = require('../models/Student');
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(400).json({ message: 'Student profile not found' });
    }

    const enrollments = await Enrollment.find({
      student: student._id,
      status: { $in: ['enrolled', 'completed'] }
    })
      .populate('course', 'title courseCode credits instructor semester year')
      .sort({ enrollmentDate: -1 });

    res.json({ enrollments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get teacher's course enrollments
router.get('/teacher/courses', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const Course = require('../models/Course');
    const courses = await Course.find({
      instructor: req.user._id,
      status: 'active'
    }).select('_id title courseCode');

    const courseIds = courses.map(course => course._id);

    const enrollments = await Enrollment.find({
      course: { $in: courseIds }
    })
      .populate('student', 'user')
      .populate('course', 'title courseCode')
      .sort({ enrollmentDate: -1 });

    res.json({ enrollments, courses });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;