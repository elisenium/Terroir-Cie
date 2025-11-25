import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  IconButton,
  Typography,
  Box,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Photo } from '../../types';

interface ImageGalleryProps {
  open: boolean;
  onClose: () => void;
  onSelectImage: (src: string, photoId: number) => void;
  photos: Photo[];
}

const ImageGallery: React.FC<ImageGalleryProps> = ({
  open,
  onClose,
  onSelectImage,
  photos,
}) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        Sélectionnez une image
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {photos.length > 0 ? (
          <ImageList cols={3} gap={8}>
            {photos.map((photo) => (
              <ImageListItem
                key={photo.photoId}
                onClick={() =>
                  onSelectImage(photo.path || '', photo.photoId || 0)
                }
                sx={{ cursor: 'pointer' }}
              >
                <img
                  src={photo.path}
                  alt={photo.description || 'Image ' + `${photo.photoId}`}
                  loading="lazy"
                  style={{ maxHeight: '200px', objectFit: 'cover' }}
                />
                <ImageListItemBar
                  title={
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 'normal',
                        whiteSpace: 'normal',
                        lineHeight: 1.5,
                        display: 'block',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {photo.description || `Photo ${photo.photoId}`}
                    </Typography>
                  }
                  position="bottom"
                  sx={{
                    background: 'rgba(0, 0, 0, 0.6)',
                    color: 'white',
                    textAlign: 'center',
                    padding: '1px',
                    width: '100%',
                  }}
                />
              </ImageListItem>
            ))}
          </ImageList>
        ) : (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '200px',
            }}
          >
            <Typography variant="body1" color="text.secondary">
              Aucune image disponible
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ImageGallery;
