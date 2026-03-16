const express = require('express');
const Grade = require('../models/Grade');
const Enrollment = require('../models/Enrollment');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get grades with filters
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const student = req.query.student || '';
    const course = req.query.course || '';
    const assignment = req.query.assignment || '';

    let query = {};

    if (student) {
      query.student = student;
    }

    if (course) {
      query.course = course;
    }

    if (assignment) {
      query['assignment.name'] = new RegExp(assignment, 'i');
    }

    const grades = await Grade.find(query)
      .populate('student', 'user')
      .populate('course', 'title courseCode')
      .populate('gradedBy', 'firstName lastName')
      .sort({ gradedDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Grade.countDocuments(query);

    res.json({
      grades,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalGrades: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single grade
router.get('/:id', auth, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate('student', 'user')
      .populate('course', 'title courseCode')
      .populate('gradedBy', 'firstName lastName');

    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    res.json({ grade });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create grade
router.post('/', auth, async (req, res) => {
  try {
    const { studentId, courseId, assignment, pointsEarned } = req.body;

    // Check if enrollment exists
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
      status: 'enrolled'
    });

    if (!enrollment) {
      return res.status(400).json({ message: 'Student is not enrolled in this course' });
    }

    // Check permissions (admin or course instructor)
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const grade = new Grade({
      student: studentId,
      course: courseId,
      assignment,
      pointsEarned,
      gradedBy: req.user._id
    });

    await grade.save();
    await grade.populate('student', 'user');
    await grade.populate('course', 'title courseCode');
    await grade.populate('gradedBy', 'firstName lastName');

    res.status(201).json({
      message: 'Grade recorded successfully',
      grade
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update grade
router.put('/:id', auth, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    // Check permissions (admin or the person who graded it)
    if (req.user.role !== 'admin' && grade.gradedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    Object.assign(grade, req.body);
    await grade.save();
    await grade.populate('student', 'user');
    await grade.populate('course', 'title courseCode');
    await grade.populate('gradedBy', 'firstName lastName');

    res.json({
      message: 'Grade updated successfully',
      grade
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete grade
router.delete('/:id', auth, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    if (req.user.role !== 'admin' && grade.gradedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Grade.findByIdAndDelete(req.params.id);

    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's grades
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const studentId = req.params.studentId;

    // Check permissions
    if (req.user.role === 'student') {
      const Student = require('../models/Student');
      const student = await Student.findOne({ user: req.user._id });
      if (!student || student._id.toString() !== studentId) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    const grades = await Grade.find({ student: studentId })
      .populate('course', 'title courseCode credits')
      .sort({ gradedDate: -1 });

    // Calculate GPA
    const gradePoints = grades.map(grade => grade.gradePoints).filter(gp => gp !== null);
    const gpa = gradePoints.length > 0
      ? gradePoints.reduce((sum, gp) => sum + gp, 0) / gradePoints.length
      : 0;

    res.json({ grades, gpa });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course grades
router.get('/course/:courseId', auth, async (req, res) => {
  try {
    const courseId = req.params.courseId;

    // Check permissions
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const grades = await Grade.find({ course: courseId })
      .populate('student', 'user')
      .sort({ 'student.user.lastName': 1, 'assignment.name': 1 });

    res.json({ grades, course });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk grade entry
router.post('/bulk', auth, async (req, res) => {
  try {
    const { courseId, assignment, grades } = req.body;

    // Check permissions
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const gradeRecords = [];

    for (const gradeData of grades) {
      const { studentId, pointsEarned } = gradeData;

      const grade = new Grade({
        student: studentId,
        course: courseId,
        assignment,
        pointsEarned,
        gradedBy: req.user._id
      });

      await grade.save();
      gradeRecords.push(grade);
    }

    res.status(201).json({
      message: 'Grades recorded successfully',
      grades: gradeRecords
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;