const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { auth } = require('../middleware/auth');
const { io } = require('../index');

const router = express.Router();

// Get all courses with pagination, search, and filters
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const department = req.query.department || '';
    const semester = req.query.semester || '';
    const year = req.query.year || '';
    const status = req.query.status || 'active';

    let query = { status };

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { courseCode: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    if (department) {
      query.department = department;
    }

    if (semester) {
      query.semester = semester;
    }

    if (year) {
      query.year = parseInt(year);
    }

    const courses = await Course.find(query)
      .populate('instructor', 'firstName lastName email')
      .populate('enrolledStudents', 'user')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Course.countDocuments(query);

    res.json({
      courses,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalCourses: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single course
router.get('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'firstName lastName email username')
      .populate('enrolledStudents', 'user')
      .populate('prerequisites', 'title courseCode');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create course
router.post('/', auth, async (req, res) => {
  try {
    // Only admin and teachers can create courses
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const course = new Course({
      ...req.body,
      instructor: req.user._id
    });

    await course.save();
    await course.populate('instructor', 'firstName lastName email username');

    // Emit socket event
    io.emit('courseCreated', course);

    res.status(201).json({
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update course
router.put('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check permissions (admin or course instructor)
    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(course, req.body);
    await course.save();
    await course.populate('instructor', 'firstName lastName email username');

    // Emit socket event
    io.emit('courseUpdated', course);

    res.json({
      message: 'Course updated successfully',
      course
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete course
router.delete('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Course.findByIdAndDelete(req.params.id);

    // Emit socket event
    io.emit('courseDeleted', req.params.id);

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Enroll student in course
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.status !== 'active') {
      return res.status(400).json({ message: 'Course is not active' });
    }

    if (course.enrolledStudents.length >= course.maxStudents) {
      return res.status(400).json({ message: 'Course is full' });
    }

    // Find student profile
    const Student = require('../models/Student');
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(400).json({ message: 'Student profile not found' });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: student._id,
      course: req.params.id
    });

    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Create enrollment
    const enrollment = new Enrollment({
      student: student._id,
      course: req.params.id
    });

    await enrollment.save();

    // Add student to course
    course.enrolledStudents.push(student._id);
    await course.save();

    await enrollment.populate('student', 'user');
    await enrollment.populate('course', 'title courseCode');

    // Emit socket event
    io.emit('studentEnrolled', { courseId: req.params.id, enrollment });

    res.status(201).json({
      message: 'Successfully enrolled in course',
      enrollment
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Unenroll student from course
router.delete('/:id/enroll', auth, async (req, res) => {
  try {
    const Student = require('../models/Student');
    const student = await Student.findOne({ user: req.user._id });

    if (!student) {
      return res.status(400).json({ message: 'Student profile not found' });
    }

    const enrollment = await Enrollment.findOneAndDelete({
      student: student._id,
      course: req.params.id
    });

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Remove student from course
    const course = await Course.findById(req.params.id);
    if (course) {
      course.enrolledStudents = course.enrolledStudents.filter(
        id => id.toString() !== student._id.toString()
      );
      await course.save();
    }

    // Emit socket event
    io.emit('studentUnenrolled', { courseId: req.params.id, studentId: student._id });

    res.json({ message: 'Successfully unenrolled from course' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course enrollments
router.get('/:id/enrollments', auth, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.id })
      .populate('student', 'user')
      .populate('course', 'title courseCode')
      .sort({ enrollmentDate: -1 });

    res.json({ enrollments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;