import React, { useState } from 'react';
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
  Avatar,
  IconButton,
} from '@mui/material';
import { PhotoCamera } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const StudentForm = ({ student, onSubmit, onCancel }) => {
  const [profilePicture, setProfilePicture] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(student?.profilePicture || '');

  const validationSchema = Yup.object({
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    password: student ? Yup.string() : Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
    studentId: Yup.string().required('Student ID is required'),
    year: Yup.string().required('Year is required'),
    major: Yup.string().required('Major is required'),
    phone: Yup.string(),
    address: Yup.object({
      street: Yup.string(),
      city: Yup.string(),
      state: Yup.string(),
      zipCode: Yup.string(),
    }),
    emergencyContact: Yup.object({
      name: Yup.string(),
      relationship: Yup.string(),
      phone: Yup.string(),
    }),
  });

  const formik = useFormik({
    initialValues: {
      firstName: student?.user?.firstName || '',
      lastName: student?.user?.lastName || '',
      email: student?.user?.email || '',
      password: '',
      studentId: student?.studentId || '',
      year: student?.year || '',
      major: student?.major || '',
      phone: student?.contactInfo?.phone || '',
      address: {
        street: student?.contactInfo?.address?.street || '',
        city: student?.contactInfo?.address?.city || '',
        state: student?.contactInfo?.address?.state || '',
        zipCode: student?.contactInfo?.address?.zipCode || '',
      },
      emergencyContact: {
        name: student?.emergencyContact?.name || '',
        relationship: student?.emergencyContact?.relationship || '',
        phone: student?.emergencyContact?.phone || '',
      },
    },
    validationSchema,
    onSubmit: async (values) => {
      const formData = new FormData();

      // User data
      formData.append('firstName', values.firstName);
      formData.append('lastName', values.lastName);
      formData.append('email', values.email);
      if (values.password) formData.append('password', values.password);

      // Student data
      formData.append('studentId', values.studentId);
      formData.append('year', values.year);
      formData.append('major', values.major);

      // Contact info
      formData.append('phone', values.phone);
      formData.append('street', values.address.street);
      formData.append('city', values.address.city);
      formData.append('state', values.address.state);
      formData.append('zipCode', values.address.zipCode);

      // Emergency contact
      formData.append('emergencyName', values.emergencyContact.name);
      formData.append('emergencyRelationship', values.emergencyContact.relationship);
      formData.append('emergencyPhone', values.emergencyContact.phone);

      // Profile picture
      if (profilePicture) {
        formData.append('profilePicture', profilePicture);
      }

      await onSubmit(formData);
    },
  });

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 2 }}>
      <Grid container spacing={3}>
        {/* Profile Picture */}
        <Grid item xs={12} sx={{ textAlign: 'center' }}>
          <Box sx={{ position: 'relative', display: 'inline-block' }}>
            <Avatar
              src={previewUrl}
              sx={{ width: 100, height: 100, mx: 'auto', mb: 2 }}
            >
              {formik.values.firstName.charAt(0)}{formik.values.lastName.charAt(0)}
            </Avatar>
            <IconButton
              color="primary"
              component="label"
              sx={{
                position: 'absolute',
                bottom: 16,
                right: -8,
                bgcolor: 'background.paper',
                '&:hover': { bgcolor: 'background.paper' },
              }}
            >
              <input
                hidden
                accept="image/*"
                type="file"
                onChange={handleFileChange}
              />
              <PhotoCamera />
            </IconButton>
          </Box>
        </Grid>

        {/* Basic Information */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Basic Information
          </Typography>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="firstName"
            name="firstName"
            label="First Name"
            value={formik.values.firstName}
            onChange={formik.handleChange}
            error={formik.touched.firstName && Boolean(formik.errors.firstName)}
            helperText={formik.touched.firstName && formik.errors.firstName}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="lastName"
            name="lastName"
            label="Last Name"
            value={formik.values.lastName}
            onChange={formik.handleChange}
            error={formik.touched.lastName && Boolean(formik.errors.lastName)}
            helperText={formik.touched.lastName && formik.errors.lastName}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="email"
            name="email"
            label="Email"
            type="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
          />
        </Grid>

        {!student && (
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              id="password"
              name="password"
              label="Password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
            />
          </Grid>
        )}

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="studentId"
            name="studentId"
            label="Student ID"
            value={formik.values.studentId}
            onChange={formik.handleChange}
            error={formik.touched.studentId && Boolean(formik.errors.studentId)}
            helperText={formik.touched.studentId && formik.errors.studentId}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Year</InputLabel>
            <Select
              id="year"
              name="year"
              value={formik.values.year}
              onChange={formik.handleChange}
              error={formik.touched.year && Boolean(formik.errors.year)}
            >
              <MenuItem value="Freshman">Freshman</MenuItem>
              <MenuItem value="Sophomore">Sophomore</MenuItem>
              <MenuItem value="Junior">Junior</MenuItem>
              <MenuItem value="Senior">Senior</MenuItem>
              <MenuItem value="Graduate">Graduate</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="major"
            name="major"
            label="Major"
            value={formik.values.major}
            onChange={formik.handleChange}
            error={formik.touched.major && Boolean(formik.errors.major)}
            helperText={formik.touched.major && formik.errors.major}
          />
        </Grid>

        {/* Contact Information */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Contact Information
          </Typography>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="phone"
            name="phone"
            label="Phone"
            value={formik.values.phone}
            onChange={formik.handleChange}
            error={formik.touched.phone && Boolean(formik.errors.phone)}
            helperText={formik.touched.phone && formik.errors.phone}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="address.street"
            name="address.street"
            label="Street Address"
            value={formik.values.address.street}
            onChange={formik.handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="address.city"
            name="address.city"
            label="City"
            value={formik.values.address.city}
            onChange={formik.handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="address.state"
            name="address.state"
            label="State"
            value={formik.values.address.state}
            onChange={formik.handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="address.zipCode"
            name="address.zipCode"
            label="ZIP Code"
            value={formik.values.address.zipCode}
            onChange={formik.handleChange}
          />
        </Grid>

        {/* Emergency Contact */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Emergency Contact
          </Typography>
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="emergencyContact.name"
            name="emergencyContact.name"
            label="Name"
            value={formik.values.emergencyContact.name}
            onChange={formik.handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="emergencyContact.relationship"
            name="emergencyContact.relationship"
            label="Relationship"
            value={formik.values.emergencyContact.relationship}
            onChange={formik.handleChange}
          />
        </Grid>

        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            id="emergencyContact.phone"
            name="emergencyContact.phone"
            label="Phone"
            value={formik.values.emergencyContact.phone}
            onChange={formik.handleChange}
          />
        </Grid>

        {/* Submit Button */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button onClick={onCancel} variant="outlined">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
              {formik.isSubmitting ? 'Saving...' : student ? 'Update Student' : 'Create Student'}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentForm;