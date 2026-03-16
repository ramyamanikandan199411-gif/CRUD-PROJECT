const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return res.status(400).json({ message: 'Validation error', errors });
    }
    next();
  };
};

const userSchemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    role: Joi.string().valid('admin', 'teacher', 'student').default('student')
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  })
};

const studentSchemas = {
  create: Joi.object({
    userId: Joi.string().required(),
    studentId: Joi.string().required(),
    dateOfBirth: Joi.date().required(),
    gender: Joi.string().valid('male', 'female', 'other').required(),
    address: Joi.object({
      street: Joi.string(),
      city: Joi.string(),
      state: Joi.string(),
      zipCode: Joi.string(),
      country: Joi.string()
    }),
    emergencyContact: Joi.object({
      name: Joi.string(),
      relationship: Joi.string(),
      phone: Joi.string(),
      email: Joi.string().email()
    })
  }),
  update: Joi.object({
    studentId: Joi.string(),
    dateOfBirth: Joi.date(),
    gender: Joi.string().valid('male', 'female', 'other'),
    address: Joi.object({
      street: Joi.string(),
      city: Joi.string(),
      state: Joi.string(),
      zipCode: Joi.string(),
      country: Joi.string()
    }),
    emergencyContact: Joi.object({
      name: Joi.string(),
      relationship: Joi.string(),
      phone: Joi.string(),
      email: Joi.string().email()
    }),
    status: Joi.string().valid('active', 'inactive', 'graduated', 'suspended'),
    graduationDate: Joi.date()
  })
};

const courseSchemas = {
  create: Joi.object({
    courseCode: Joi.string().required(),
    title: Joi.string().required(),
    description: Joi.string().required(),
    department: Joi.string().required(),
    credits: Joi.number().min(1).max(6).required(),
    semester: Joi.string().valid('Fall', 'Spring', 'Summer', 'Winter').required(),
    year: Joi.number().min(2020).required(),
    schedule: Joi.array().items(Joi.object({
      day: Joi.string().valid('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
      startTime: Joi.string(),
      endTime: Joi.string(),
      location: Joi.string()
    })),
    maxStudents: Joi.number().min(1).required(),
    prerequisites: Joi.array().items(Joi.string()),
    syllabus: Joi.string(),
    tags: Joi.array().items(Joi.string())
  }),
  update: Joi.object({
    courseCode: Joi.string(),
    title: Joi.string(),
    description: Joi.string(),
    department: Joi.string(),
    credits: Joi.number().min(1).max(6),
    semester: Joi.string().valid('Fall', 'Spring', 'Summer', 'Winter'),
    year: Joi.number().min(2020),
    schedule: Joi.array().items(Joi.object({
      day: Joi.string().valid('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
      startTime: Joi.string(),
      endTime: Joi.string(),
      location: Joi.string()
    })),
    maxStudents: Joi.number().min(1),
    prerequisites: Joi.array().items(Joi.string()),
    syllabus: Joi.string(),
    status: Joi.string().valid('active', 'inactive', 'cancelled'),
    tags: Joi.array().items(Joi.string())
  })
};

const gradeSchemas = {
  create: Joi.object({
    studentId: Joi.string().required(),
    courseId: Joi.string().required(),
    assignment: Joi.object({
      name: Joi.string().required(),
      type: Joi.string().valid('homework', 'quiz', 'midterm', 'final', 'project', 'participation').required(),
      weight: Joi.number().min(0).max(100).required(),
      maxPoints: Joi.number().min(0).required()
    }).required(),
    pointsEarned: Joi.number().min(0).required()
  }),
  update: Joi.object({
    assignment: Joi.object({
      name: Joi.string(),
      type: Joi.string().valid('homework', 'quiz', 'midterm', 'final', 'project', 'participation'),
      weight: Joi.number().min(0).max(100),
      maxPoints: Joi.number().min(0)
    }),
    pointsEarned: Joi.number().min(0),
    comments: Joi.string()
  })
};

const attendanceSchemas = {
  mark: Joi.object({
    courseId: Joi.string().required(),
    date: Joi.date().required(),
    attendanceRecords: Joi.array().items(Joi.object({
      studentId: Joi.string().required(),
      status: Joi.string().valid('present', 'absent', 'late', 'excused').required(),
      notes: Joi.string(),
      checkInTime: Joi.date(),
      checkOutTime: Joi.date()
    })).required()
  })
};

module.exports = {
  validate,
  userSchemas,
  studentSchemas,
  courseSchemas,
  gradeSchemas,
  attendanceSchemas
};