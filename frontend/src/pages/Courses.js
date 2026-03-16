import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  TextField,
  Button,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourses, createCourse, updateCourse } from '../store/slices/courseSlice';
import CourseCard from '../components/CourseCard';
import CourseForm from '../components/CourseForm';

const Courses = () => {
  const dispatch = useDispatch();
  const { courses, isLoading, error } = useSelector((state) => state.courses);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    dispatch(fetchCourses({ search }));
  }, [dispatch, search]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handleAddCourse = () => {
    setEditingCourse(null);
    setDialogOpen(true);
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingCourse(null);
  };

  const handleFormSubmit = async (courseData) => {
    try {
      if (editingCourse) {
        await dispatch(updateCourse({ id: editingCourse._id, courseData })).unwrap();
      } else {
        await dispatch(createCourse(courseData)).unwrap();
      }
      handleDialogClose();
    } catch (error) {
      console.error('Failed to save course:', error);
    }
  };

  const filteredCourses = courses.filter(course =>
    course.title?.toLowerCase().includes(search.toLowerCase()) ||
    course.courseCode?.toLowerCase().includes(search.toLowerCase()) ||
    course.instructor?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    course.instructor?.lastName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Courses
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddCourse}
        >
          Add Course
        </Button>
      </Box>

      {/* Search */}
      <Box sx={{ mb: 3 }}>
        <TextField
          label="Search courses"
          variant="outlined"
          value={search}
          onChange={handleSearchChange}
          fullWidth
          placeholder="Search by title, code, or instructor..."
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Courses Grid */}
      {isLoading && courses.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredCourses.map((course) => (
            <Grid item key={course._id} xs={12} sm={6} md={4}>
              <CourseCard course={course} onEdit={handleEditCourse} />
            </Grid>
          ))}
        </Grid>
      )}

      {filteredCourses.length === 0 && !isLoading && (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No courses found
          </Typography>
        </Box>
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={handleAddCourse}
      >
        <AddIcon />
      </Fab>

      {/* Course Form Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingCourse ? 'Edit Course' : 'Add New Course'}
        </DialogTitle>
        <DialogContent>
          <CourseForm
            course={editingCourse}
            onSubmit={handleFormSubmit}
            onCancel={handleDialogClose}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Courses;