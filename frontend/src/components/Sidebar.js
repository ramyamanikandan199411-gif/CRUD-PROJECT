import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { setSidebarOpen } from '../store/slices/uiSlice';
import { useNavigate } from 'react-router-dom';
import HomeIcon from '@mui/icons-material/Home';
import SchoolIcon from '@mui/icons-material/School';
import ClassIcon from '@mui/icons-material/Class';
import PersonIcon from '@mui/icons-material/Person';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventNoteIcon from '@mui/icons-material/EventNote';

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { sidebarOpen } = useSelector((state) => state.ui);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const menuItems = [
    { text: 'Dashboard', icon: <HomeIcon />, path: '/' },
    { text: 'Students', icon: <SchoolIcon />, path: '/students' },
    { text: 'Courses', icon: <ClassIcon />, path: '/courses' },
  ];

  const authenticatedItems = [
    { text: 'My Profile', icon: <PersonIcon />, path: '/profile' },
    { text: 'Grades', icon: <AssessmentIcon />, path: '/grades' },
    { text: 'Attendance', icon: <EventNoteIcon />, path: '/attendance' },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    dispatch(setSidebarOpen(false));
  };

  return (
    <Drawer
      anchor="left"
      open={sidebarOpen}
      onClose={() => dispatch(setSidebarOpen(false))}
    >
      <Box sx={{ width: 250 }} role="presentation">
        <List>
          {menuItems.map((item) => (
            <ListItem button key={item.text} onClick={() => handleNavigate(item.path)}>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItem>
          ))}
          {isAuthenticated && (
            <>
              <Divider />
              {authenticatedItems.map((item) => (
                <ListItem button key={item.text} onClick={() => handleNavigate(item.path)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItem>
              ))}
            </>
          )}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;