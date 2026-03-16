import React, { useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudents } from '../store/slices/studentSlice';
import { fetchCourses } from '../store/slices/courseSlice';
import SchoolIcon from '@mui/icons-material/School';
import ClassIcon from '@mui/icons-material/Class';
import PeopleIcon from '@mui/icons-material/People';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';

const Home = () => {
  const dispatch = useDispatch();
  const { students, isLoading: studentsLoading } = useSelector((state) => state.students);
  const { courses, isLoading: coursesLoading } = useSelector((state) => state.courses);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchStudents({ limit: 5 }));
    dispatch(fetchCourses({ limit: 5 }));
  }, [dispatch]);

  const stats = [
    {
      title: 'Total Students',
      value: students.length,
      icon: <SchoolIcon />,
      color: 'primary',
    },
    {
      title: 'Active Courses',
      value: courses.filter(course => course.status === 'active').length,
      icon: <ClassIcon />,
      color: 'secondary',
    },
    {
      title: 'Total Enrollments',
      value: courses.reduce((total, course) => total + course.enrolledStudents.length, 0),
      icon: <PeopleIcon />,
      color: 'success',
    },
    {
      title: 'Average GPA',
      value: '3.2',
      icon: <TrendingUpIcon />,
      color: 'warning',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Welcome back, {user?.firstName} {user?.lastName}!
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Avatar sx={{ bgcolor: `${stat.color}.main`, mr: 2 }}>
                    {stat.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" component="div">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Students */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Recent Students" />
            <CardContent>
              {studentsLoading ? (
                <LinearProgress />
              ) : (
                <List>
                  {students.slice(0, 5).map((student, index) => (
                    <React.Fragment key={student._id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar src={student.profilePicture}>
                            {student.user?.firstName?.charAt(0)}
                            {student.user?.lastName?.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={`${student.user?.firstName} ${student.user?.lastName}`}
                          secondary={`ID: ${student.studentId} • GPA: ${student.gpa || 'N/A'}`}
                        />
                        <Chip
                          label={student.status}
                          color={student.status === 'active' ? 'success' : 'default'}
                          size="small"
                        />
                      </ListItem>
                      {index < students.slice(0, 5).length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Courses */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Active Courses" />
            <CardContent>
              {coursesLoading ? (
                <LinearProgress />
              ) : (
                <List>
                  {courses.filter(course => course.status === 'active').slice(0, 5).map((course, index) => (
                    <React.Fragment key={course._id}>
                      <ListItem>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'secondary.main' }}>
                            <ClassIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={course.title}
                          secondary={`${course.courseCode} • ${course.enrolledStudents.length}/${course.maxStudents} students`}
                        />
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                          <Chip label={course.semester} size="small" sx={{ mb: 0.5 }} />
                          <Typography variant="caption" color="text.secondary">
                            {course.year}
                          </Typography>
                        </Box>
                      </ListItem>
                      {index < courses.filter(course => course.status === 'active').slice(0, 5).length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <SchoolIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6">Add Student</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <ClassIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 1 }} />
                <Typography variant="h6">Create Course</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <PeopleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                <Typography variant="h6">Mark Attendance</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingUpIcon sx={{ fontSize: 48, color: 'warning.main', mb: 1 }} />
                <Typography variant="h6">View Reports</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Home;