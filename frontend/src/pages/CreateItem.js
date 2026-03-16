import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ItemForm from '../components/ItemForm';

const CreateItem = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/');
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Create New Item
        </Typography>
      </Box>
      <ItemForm onSuccess={handleSuccess} />
    </Container>
  );
};

export default CreateItem;