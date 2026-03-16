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
import { fetchStudents, createStudent, updateStudent } from '../store/slices/studentSlice';
import StudentCard from '../components/StudentCard';
import StudentForm from '../components/StudentForm';

const Students = () => {
  const dispatch = useDispatch();
  const { students, isLoading, error } = useSelector((state) => state.students);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => {
    dispatch(fetchStudents({ search }));
  }, [dispatch, search]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handleAddStudent = () => {
    setEditingStudent(null);
    setDialogOpen(true);
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingStudent(null);
  };

  const handleFormSubmit = async (studentData) => {
    try {
      if (editingStudent) {
        await dispatch(updateStudent({ id: editingStudent._id, studentData })).unwrap();
      } else {
        await dispatch(createStudent(studentData)).unwrap();
      }
      handleDialogClose();
    } catch (error) {
      console.error('Failed to save student:', error);
    }
  };

  const filteredStudents = students.filter(student =>
    student.user?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    student.user?.lastName?.toLowerCase().includes(search.toLowerCase()) ||
    student.studentId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Students
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddStudent}
        >
          Add Student
        </Button>
      </Box>

      {/* Search */}
      <Box sx={{ mb: 3 }}>
        <TextField
          label="Search students"
          variant="outlined"
          value={search}
          onChange={handleSearchChange}
          fullWidth
          placeholder="Search by name or student ID..."
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Students Grid */}
      {isLoading && students.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredStudents.map((student) => (
            <Grid item key={student._id} xs={12} sm={6} md={4}>
              <StudentCard student={student} onEdit={handleEditStudent} />
            </Grid>
          ))}
        </Grid>
      )}

      {filteredStudents.length === 0 && !isLoading && (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No students found
          </Typography>
        </Box>
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={handleAddStudent}
      >
        <AddIcon />
      </Fab>

      {/* Student Form Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingStudent ? 'Edit Student' : 'Add New Student'}
        </DialogTitle>
        <DialogContent>
          <StudentForm
            student={editingStudent}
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

export default Students;