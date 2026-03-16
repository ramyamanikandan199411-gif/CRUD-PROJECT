import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Avatar,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import { MoreVert as MoreVertIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { deleteStudent } from '../store/slices/studentSlice';

const StudentCard = ({ student, onEdit }) => {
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
    onEdit(student);
  };

  const handleDelete = () => {
    handleMenuClose();
    if (window.confirm('Are you sure you want to delete this student?')) {
      dispatch(deleteStudent(student._id));
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            src={student.profilePicture}
            sx={{ width: 56, height: 56, mr: 2 }}
          >
            {student.user?.firstName?.charAt(0)}
            {student.user?.lastName?.charAt(0)}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div">
              {student.user?.firstName} {student.user?.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ID: {student.studentId}
            </Typography>
          </Box>
          <IconButton onClick={handleMenuClick}>
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Email: {student.user?.email}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Phone: {student.contactInfo?.phone || 'N/A'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            GPA: {student.gpa || 'N/A'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            label={student.status}
            color={student.status === 'active' ? 'success' : 'default'}
            size="small"
          />
          <Chip
            label={student.year}
            variant="outlined"
            size="small"
          />
          <Chip
            label={student.major}
            variant="outlined"
            size="small"
          />
        </Box>
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary">
          Enrolled: {student.enrollments?.length || 0} courses
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Attendance: {student.attendanceRate || 0}%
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

export default StudentCard;