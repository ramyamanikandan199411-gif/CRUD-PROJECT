import React, { useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchItem } from '../store/slices/itemSlice';
import ItemForm from '../components/ItemForm';

const EditItem = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentItem, isLoading, error } = useSelector((state) => state.items);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(fetchItem(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (currentItem && user && currentItem.user._id !== user._id) {
      navigate('/');
    }
  }, [currentItem, user, navigate]);

  const handleSuccess = () => {
    navigate(`/item/${id}`);
  };

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography color="error">{error.message}</Typography>
      </Container>
    );
  }

  if (!currentItem) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography>Item not found</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Edit Item
        </Typography>
      </Box>
      <ItemForm item={currentItem} onSuccess={handleSuccess} />
    </Container>
  );
};

export default EditItem;