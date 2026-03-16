import React, { useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Chip,
  Avatar,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchItem, deleteItem, likeItem } from '../store/slices/itemSlice';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

const ItemDetail = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentItem, isLoading, error } = useSelector((state) => state.items);
  const { user } = useSelector((state) => state.auth);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchItem(id));
    }
  }, [dispatch, id]);

  const handleLike = () => {
    if (user) {
      dispatch(likeItem(id));
    }
  };

  const handleEdit = () => {
    navigate(`/edit/${id}`);
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    dispatch(deleteItem(id));
    setDeleteDialogOpen(false);
    navigate('/');
  };

  const isLiked = user && currentItem?.likes?.some((like) => like._id === user._id);
  const isOwner = user && currentItem?.user?._id === user._id;

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Typography>Loading...</Typography>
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
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              {currentItem.images && currentItem.images.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <img
                    src={currentItem.images[0]}
                    alt={currentItem.title}
                    style={{ width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 8 }}
                  />
                </Box>
              )}
              <Typography variant="h4" gutterBottom>
                {currentItem.title}
              </Typography>
              <Typography variant="h5" color="primary" gutterBottom>
                ${currentItem.price}
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {currentItem.description}
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Chip label={currentItem.category} />
              </Box>
              {currentItem.tags && currentItem.tags.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  {currentItem.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" sx={{ mr: 1, mb: 1 }} />
                  ))}
                </Box>
              )}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <IconButton onClick={handleLike} disabled={!user}>
                    {isLiked ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
                  </IconButton>
                  <Typography sx={{ mr: 2 }}>{currentItem.likeCount || 0}</Typography>
                  <VisibilityIcon sx={{ mr: 0.5 }} />
                  <Typography>{currentItem.views}</Typography>
                </Box>
                {isOwner && (
                  <Box>
                    <Button startIcon={<EditIcon />} onClick={handleEdit} sx={{ mr: 1 }}>
                      Edit
                    </Button>
                    <Button startIcon={<DeleteIcon />} color="error" onClick={handleDelete}>
                      Delete
                    </Button>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Seller Information
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar
                  src={currentItem.user.avatar}
                  alt={currentItem.user.username}
                  sx={{ width: 48, height: 48, mr: 2 }}
                >
                  {currentItem.user.username.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1">{currentItem.user.username}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Member since {new Date(currentItem.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>
              <Button variant="contained" fullWidth>
                Contact Seller
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Item</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this item? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ItemDetail;