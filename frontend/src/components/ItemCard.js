import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Chip,
  Avatar,
  Box,
  IconButton,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { likeItem } from '../store/slices/itemSlice';
import { useNavigate } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import VisibilityIcon from '@mui/icons-material/Visibility';

const ItemCard = ({ item }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLike = (e) => {
    e.stopPropagation();
    if (user) {
      dispatch(likeItem(item._id));
    }
  };

  const handleCardClick = () => {
    navigate(`/item/${item._id}`);
  };

  const isLiked = user && item.likes.some((like) => like._id === user._id);

  return (
    <Card sx={{ maxWidth: 345, cursor: 'pointer' }} onClick={handleCardClick}>
      {item.images && item.images.length > 0 && (
        <CardMedia
          component="img"
          height="140"
          image={item.images[0]}
          alt={item.title}
        />
      )}
      <CardContent>
        <Typography gutterBottom variant="h5" component="div">
          {item.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {item.description.length > 100
            ? `${item.description.substring(0, 100)}...`
            : item.description}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Avatar
            src={item.user.avatar}
            alt={item.user.username}
            sx={{ width: 24, height: 24, mr: 1 }}
          >
            {item.user.username.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="body2" color="text.secondary">
            {item.user.username}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6" color="primary">
            ${item.price}
          </Typography>
          <Chip label={item.category} size="small" />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton size="small" onClick={handleLike} disabled={!user}>
              {isLiked ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
            </IconButton>
            <Typography variant="body2" sx={{ mr: 2 }}>
              {item.likeCount || 0}
            </Typography>
            <VisibilityIcon sx={{ mr: 0.5 }} />
            <Typography variant="body2">{item.views}</Typography>
          </Box>
          <Button size="small" variant="outlined">
            View Details
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ItemCard;