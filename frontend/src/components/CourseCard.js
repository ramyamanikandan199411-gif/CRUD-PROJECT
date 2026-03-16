import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  LinearProgress,
} from '@mui/material';
import { MoreVert as MoreVertIcon, Edit as EditIcon, Delete as DeleteIcon, Class as ClassIcon } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { deleteCourse } from '../store/slices/courseSlice';

const CourseCard = ({ course, onEdit }) => {
  const dispatch = useDispatch();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    handleMenuClose();
    onEdit(course);
  };

  const handleDelete = () => {
    handleMenuClose();
    if (window.confirm('Are you sure you want to delete this course?')) {
      dispatch(deleteCourse(course._id));
    }
  };

  const enrollmentPercentage = course.maxStudents > 0
    ? (course.enrolledStudents.length / course.maxStudents) * 100
    : 0;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <ClassIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div">
              {course.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {course.courseCode}
            </Typography>
          </Box>
          <IconButton onClick={handleMenuClick}>
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {course.description}
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Instructor: {course.instructor?.firstName} {course.instructor?.lastName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Credits: {course.credits}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Schedule: {course.schedule}
          </Typography>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2">Enrollment</Typography>
            <Typography variant="body2">
              {course.enrolledStudents.length}/{course.maxStudents}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={enrollmentPercentage}
            color={enrollmentPercentage > 90 ? 'error' : enrollmentPercentage > 70 ? 'warning' : 'success'}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            label={course.status}
            color={course.status === 'active' ? 'success' : 'default'}
            size="small"
          />
          <Chip
            label={course.semester}
            variant="outlined"
            size="small"
          />
          <Chip
            label={course.year}
            variant="outlined"
            size="small"
          />
        </Box>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary">
          Prerequisites: {course.prerequisites?.length || 0}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Department: {course.department}
        </Typography>
      </CardActions>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <EditIcon sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <DeleteIcon sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default CourseCard;