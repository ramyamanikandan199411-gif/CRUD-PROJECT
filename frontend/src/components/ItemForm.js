import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Grid,
  Chip,
  IconButton,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useDispatch } from 'react-redux';
import { createItem, updateItem } from '../store/slices/itemSlice';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import CloseIcon from '@mui/icons-material/Close';

const validationSchema = Yup.object({
  title: Yup.string().required('Title is required').max(100, 'Title too long'),
  description: Yup.string().required('Description is required').max(1000, 'Description too long'),
  price: Yup.number().required('Price is required').min(0, 'Price must be positive'),
  category: Yup.string().required('Category is required'),
  tags: Yup.array().of(Yup.string()),
});

const ItemForm = ({ item, onSuccess }) => {
  const dispatch = useDispatch();
  const [images, setImages] = useState(item?.images || []);
  const [uploading, setUploading] = useState(false);

  const formik = useFormik({
    initialValues: {
      title: item?.title || '',
      description: item?.description || '',
      price: item?.price || '',
      category: item?.category || '',
      tags: item?.tags || [],
    },
    validationSchema,
    onSubmit: async (values) => {
      const itemData = { ...values, images };

      if (item) {
        await dispatch(updateItem({ id: item._id, itemData }));
      } else {
        await dispatch(createItem(itemData));
      }

      if (onSuccess) onSuccess();
    },
  });

  const onDrop = async (acceptedFiles) => {
    setUploading(true);
    try {
      const formData = new FormData();
      acceptedFiles.forEach((file) => {
        formData.append('images', file);
      });

      const response = await axios.post('http://localhost:5000/api/upload/multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setImages([...images, ...response.data.imageUrls]);
    } catch (error) {
      console.error('Upload failed:', error);
    }
    setUploading(false);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: 'image/*',
    multiple: true,
  });

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleAddTag = (event) => {
    if (event.key === 'Enter' && event.target.value.trim()) {
      const newTag = event.target.value.trim();
      if (!formik.values.tags.includes(newTag)) {
        formik.setFieldValue('tags', [...formik.values.tags, newTag]);
      }
      event.target.value = '';
    }
  };

  const removeTag = (tagToRemove) => {
    formik.setFieldValue('tags', formik.values.tags.filter((tag) => tag !== tagToRemove));
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>
        {item ? 'Edit Item' : 'Create New Item'}
      </Typography>
      <Box component="form" onSubmit={formik.handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              id="title"
              name="title"
              label="Title"
              value={formik.values.title}
              onChange={formik.handleChange}
              error={formik.touched.title && Boolean(formik.errors.title)}
              helperText={formik.touched.title && formik.errors.title}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              id="description"
              name="description"
              label="Description"
              multiline
              rows={4}
              value={formik.values.description}
              onChange={formik.handleChange}
              error={formik.touched.description && Boolean(formik.errors.description)}
              helperText={formik.touched.description && formik.errors.description}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              id="price"
              name="price"
              label="Price"
              type="number"
              value={formik.values.price}
              onChange={formik.handleChange}
              error={formik.touched.price && Boolean(formik.errors.price)}
              helperText={formik.touched.price && formik.errors.price}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              id="category"
              name="category"
              label="Category"
              value={formik.values.category}
              onChange={formik.handleChange}
              error={formik.touched.category && Boolean(formik.errors.category)}
              helperText={formik.touched.category && formik.errors.category}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Tags (press Enter to add)"
              onKeyPress={handleAddTag}
              helperText="Add tags and press Enter"
            />
            <Box sx={{ mt: 1 }}>
              {formik.values.tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => removeTag(tag)}
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed #ccc',
                borderRadius: 2,
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                bgcolor: isDragActive ? 'action.hover' : 'background.paper',
              }}
            >
              <input {...getInputProps()} />
              {uploading ? (
                <Typography>Uploading...</Typography>
              ) : isDragActive ? (
                <Typography>Drop the images here...</Typography>
              ) : (
                <Typography>Drag 'n' drop images here, or click to select</Typography>
              )}
            </Box>
            <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {images.map((image, index) => (
                <Box key={index} sx={{ position: 'relative' }}>
                  <img
                    src={image}
                    alt={`Upload ${index}`}
                    style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => removeImage(index)}
                    sx={{ position: 'absolute', top: 0, right: 0, bgcolor: 'rgba(255,255,255,0.8)' }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={formik.isSubmitting}
            >
              {item ? 'Update Item' : 'Create Item'}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
};

export default ItemForm;