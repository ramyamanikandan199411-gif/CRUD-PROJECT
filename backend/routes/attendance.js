const express = require('express');
const Attendance = require('../models/Attendance');
const Enrollment = require('../models/Enrollment');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get attendance records with filters
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const student = req.query.student || '';
    const course = req.query.course || '';
    const date = req.query.date || '';
    const status = req.query.status || '';

    let query = {};

    if (student) {
      query.student = student;
    }

    if (course) {
      query.course = course;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (status) {
      query.status = status;
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'user')
      .populate('course', 'title courseCode')
      .populate('markedBy', 'firstName lastName')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Attendance.countDocuments(query);

    res.json({
      attendance,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalRecords: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark attendance for a course
router.post('/mark', auth, async (req, res) => {
  try {
    const { courseId, date, attendanceRecords } = req.body;

    // Check if user is authorized (admin or course instructor)
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const attendanceDate = new Date(date);
    const results = [];

    for (const record of attendanceRecords) {
      const { studentId, status, notes, checkInTime, checkOutTime } = record;

      // Check if student is enrolled
      const enrollment = await Enrollment.findOne({
        student: studentId,
        course: courseId,
        status: 'enrolled'
      });

      if (!enrollment) {
        continue; // Skip if not enrolled
      }

      // Create or update attendance record
      const attendance = await Attendance.findOneAndUpdate(
        {
          student: studentId,
          course: courseId,
          date: attendanceDate
        },
        {
          status,
          notes,
          checkInTime: checkInTime ? new Date(checkInTime) : undefined,
          checkOutTime: checkOutTime ? new Date(checkOutTime) : undefined,
          markedBy: req.user._id
        },
        { upsert: true, new: true }
      );

      // Update enrollment attendance count
      const courseAttendance = await Attendance.find({
        student: studentId,
        course: courseId
      });

      const presentCount = courseAttendance.filter(a => a.status === 'present').length;
      const totalSessions = courseAttendance.length;

      enrollment.attendanceCount = presentCount;
      enrollment.totalSessions = totalSessions;
      await enrollment.save();

      results.push(attendance);
    }

    res.json({
      message: 'Attendance marked successfully',
      attendance: results
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance for a specific course and date
router.get('/course/:courseId/date/:date', auth, async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const date = new Date(req.params.date);

    // Check permissions
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get all enrolled students
    const enrollments = await Enrollment.find({
      course: courseId,
      status: 'enrolled'
    }).populate('student', 'user');

    // Get existing attendance records
    const attendanceRecords = await Attendance.find({
      course: courseId,
      date: date
    }).populate('student', 'user');

    const attendanceMap = new Map();
    attendanceRecords.forEach(record => {
      attendanceMap.set(record.student._id.toString(), record);
    });

    // Combine enrollment and attendance data
    const attendanceData = enrollments.map(enrollment => ({
      student: enrollment.student,
      attendance: attendanceMap.get(enrollment.student._id.toString()) || null
    }));

    res.json({ attendanceData });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's attendance summary
router.get('/student/:studentId/summary', auth, async (req, res) => {
  try {
    const studentId = req.params.studentId;

    // Check permissions (admin, teacher, or the student themselves)
    if (req.user.role === 'student') {
      const Student = require('../models/Student');
      const student = await Student.findOne({ user: req.user._id });
      if (!student || student._id.toString() !== studentId) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    const attendance = await Attendance.find({ student: studentId })
      .populate('course', 'title courseCode')
      .sort({ date: -1 });

    const summary = {
      totalRecords: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      excused: attendance.filter(a => a.status === 'excused').length,
      attendancePercentage: attendance.length > 0
        ? (attendance.filter(a => a.status === 'present').length / attendance.length) * 100
        : 0
    };

    res.json({ summary, attendance });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course attendance summary
router.get('/course/:courseId/summary', auth, async (req, res) => {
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

    const attendance = await Attendance.find({ course: courseId })
      .populate('student', 'user')
      .sort({ date: -1 });

    const summary = {
      totalRecords: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      excused: attendance.filter(a => a.status === 'excused').length,
      averageAttendance: attendance.length > 0
        ? (attendance.filter(a => a.status === 'present').length / attendance.length) * 100
        : 0
    };

    res.json({ summary, attendance });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;