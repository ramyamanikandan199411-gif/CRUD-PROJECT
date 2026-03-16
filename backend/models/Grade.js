const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  assignment: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['homework', 'quiz', 'midterm', 'final', 'project', 'participation'],
      required: true
    },
    weight: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    maxPoints: {
      type: Number,
      required: true,
      min: 0
    }
  },
  pointsEarned: {
    type: Number,
    required: true,
    min: 0
  },
  percentage: {
    type: Number,
    min: 0,
    max: 100
  },
  letterGrade: {
    type: String,
    enum: ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F']
  },
  gradePoints: {
    type: Number,
    min: 0,
    max: 4.0
  },
  gradedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  gradedDate: {
    type: Date,
    default: Date.now
  },
  comments: String,
  isFinal: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Calculate percentage and letter grade before saving
gradeSchema.pre('save', function(next) {
  if (this.pointsEarned !== undefined && this.assignment.maxPoints) {
    this.percentage = (this.pointsEarned / this.assignment.maxPoints) * 100;

    // Calculate letter grade
    if (this.percentage >= 93) this.letterGrade = 'A';
    else if (this.percentage >= 90) this.letterGrade = 'A-';
    else if (this.percentage >= 87) this.letterGrade = 'B+';
    else if (this.percentage >= 83) this.letterGrade = 'B';
    else if (this.percentage >= 80) this.letterGrade = 'B-';
    else if (this.percentage >= 77) this.letterGrade = 'C+';
    else if (this.percentage >= 73) this.letterGrade = 'C';
    else if (this.percentage >= 70) this.letterGrade = 'C-';
    else if (this.percentage >= 67) this.letterGrade = 'D+';
    else if (this.percentage >= 60) this.letterGrade = 'D';
    else this.letterGrade = 'F';

    // Calculate grade points
    const gradeScale = {
      'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0.0
    };
    this.gradePoints = gradeScale[this.letterGrade];
  }
  next();
});

// Compound index to prevent duplicate grades
gradeSchema.index({ student: 1, course: 1, 'assignment.name': 1 }, { unique: true });

module.exports = mongoose.model('Grade', gradeSchema);