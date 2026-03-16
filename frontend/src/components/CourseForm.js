import React, { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../store/slices/authSlice';

const CourseForm = ({ course, onSubmit, onCancel }) => {
  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.auth);
  const [prerequisites, setPrerequisites] = useState(course?.prerequisites || []);

  useEffect(() => {
    dispatch(fetchUsers({ role: 'teacher' }));
  }, [dispatch]);

  const validationSchema = Yup.object({
    title: Yup.string().required('Course title is required'),
    courseCode: Yup.string().required('Course code is required'),
    description: Yup.string().required('Description is required'),
    instructor: Yup.string().required('Instructor is required'),
    department: Yup.string().required('Department is required'),
    credits: Yup.number().min(1, 'Credits must be at least 1').required('Credits are required'),
    maxStudents: Yup.number().min(1, 'Maximum students must be at least 1').required('Maximum students is required'),
    semester: Yup.string().required('Semester is required'),
    year: Yup.number().min(2020, 'Year must be 2020 or later').required('Year is required'),
    schedule: Yup.string().required('Schedule is required'),
    status: Yup.string().required('Status is required'),
  });

  const formik = useFormik({
    initialValues: {
      title: course?.title || '',
      courseCode: course?.courseCode || '',
      description: course?.description || '',
      instructor: course?.instructor?._id || '',
      department: course?.department || '',
      credits: course?.credits || 3,
      maxStudents: course?.maxStudents || 30,
      semester: course?.semester || '',
      year: course?.year || new Date().getFullYear(),
      schedule: course?.schedule || '',
      status: course?.status || 'active',
    },
    validationSchema,
    onSubmit: async (values) => {
      const courseData = {
        ...values,
        prerequisites,
      };
      await onSubmit(courseData);
    },
  });

  const handleAddPrerequisite = (prereq) => {
    if (prereq && !prerequisites.includes(prereq)) {
      setPrerequisites([...prerequisites, prereq]);
    }
  };

  const handleRemovePrerequisite = (prereq) => {
    setPrerequisites(prerequisites.filter(p => p !== prereq));
  };

  const teachers = users.filter(user => user.role === 'teacher');

  return (
    <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 2 }}>
      <Grid container spacing={3}>
        {/* Basic Information */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Basic Information
          </Typography>
        </Grid>

        <Grid item xs={12} sm={8}>
          <TextField
            fullWidth
            id="title"
            name="title"
            label="Course Title"
            value={formik.values.title}
            onChange={formik.handleChange}
            error={formik.touched.title && Boolean(formik.errors.title)}
            helperText={formik.touched.title && formik.errors.title}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="courseCode"
            name="courseCode"
            label="Course Code"
            value={formik.values.courseCode}
            onChange={formik.handleChange}
            error={formik.touched.courseCode && Boolean(formik.errors.courseCode)}
            helperText={formik.touched.courseCode && formik.errors.courseCode}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            id="description"
            name="description"
            label="Description"
            multiline
            rows={3}
            value={formik.values.description}
            onChange={formik.handleChange}
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={formik.touched.description && formik.errors.description}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Instructor</InputLabel>
            <Select
              id="instructor"
              name="instructor"
              value={formik.values.instructor}
              onChange={formik.handleChange}
              error={formik.touched.instructor && Boolean(formik.errors.instructor)}
            >
              {teachers.map((teacher) => (
                <MenuItem key={teacher._id} value={teacher._id}>
                  {teacher.firstName} {teacher.lastName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="department"
            name="department"
            label="Department"
            value={formik.values.department}
            onChange={formik.handleChange}
            error={formik.touched.department && Boolean(formik.errors.department)}
            helperText={formik.touched.department && formik.errors.department}
          />
        </Grid>

        {/* Course Details */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Course Details
          </Typography>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="credits"
            name="credits"
            label="Credits"
            type="number"
            value={formik.values.credits}
            onChange={formik.handleChange}
            error={formik.touched.credits && Boolean(formik.errors.credits)}
            helperText={formik.touched.credits && formik.errors.credits}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="maxStudents"
            name="maxStudents"
            label="Maximum Students"
            type="number"
            value={formik.values.maxStudents}
            onChange={formik.handleChange}
            error={formik.touched.maxStudents && Boolean(formik.errors.maxStudents)}
            helperText={formik.touched.maxStudents && formik.errors.maxStudents}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <FormControl fullWidth>
            <InputLabel>Semester</InputLabel>
            <Select
              id="semester"
              name="semester"
              value={formik.values.semester}
              onChange={formik.handleChange}
              error={formik.touched.semester && Boolean(formik.errors.semester)}
            >
              <MenuItem value="Fall">Fall</MenuItem>
              <MenuItem value="Spring">Spring</MenuItem>
              <MenuItem value="Summer">Summer</MenuItem>
              <MenuItem value="Winter">Winter</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="year"
            name="year"
            label="Year"
            type="number"
            value={formik.values.year}
            onChange={formik.handleChange}
            error={formik.touched.year && Boolean(formik.errors.year)}
            helperText={formik.touched.year && formik.errors.year}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              id="status"
              name="status"
              value={formik.values.status}
              onChange={formik.handleChange}
              error={formik.touched.status && Boolean(formik.errors.status)}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            id="schedule"
            name="schedule"
            label="Schedule (e.g., MWF 9:00-10:00 AM)"
            value={formik.values.schedule}
            onChange={formik.handleChange}
            error={formik.touched.schedule && Boolean(formik.errors.schedule)}
            helperText={formik.touched.schedule && formik.errors.schedule}
          />
        </Grid>

        {/* Prerequisites */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Prerequisites
          </Typography>
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              label="Add Prerequisite Course Code"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddPrerequisite(e.target.value);
                  e.target.value = '';
                }
              }}
              placeholder="Enter course code and press Enter"
            />
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {prerequisites.map((prereq, index) => (
              <Chip
                key={index}
                label={prereq}
                onDelete={() => handleRemovePrerequisite(prereq)}
                color="primary"
                variant="outlined"
              />
            ))}
          </Box>
        </Grid>

        {/* Submit Button */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button onClick={onCancel} variant="outlined">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
              {formik.isSubmitting ? 'Saving...' : course ? 'Update Course' : 'Create Course'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CourseForm;