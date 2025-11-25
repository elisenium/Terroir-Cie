import React from 'react';
import {
  Box,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CollectionsIcon from '@mui/icons-material/Collections';
import ImageGallery from '../ImageGallery/ImageGallery';
import { Photo } from '../../types';

interface ImageUploaderProps {
  photoPreview: string | null;
  selectedSource: string;
  setSelectedSource: (value: string) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  openGallery: boolean;
  handleOpenGallery: () => void;
  handleCloseGallery: () => void;
  handleSelectImage: (src: string, photoId: number) => void;
  photos: Photo[];
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  photoPreview,
  selectedSource,
  setSelectedSource,
  handleFileChange,
  openGallery,
  handleOpenGallery,
  handleCloseGallery,
  handleSelectImage,
  photos,
}) => (
  <Box>
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '260px',
        border: '1px dashed gray',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
    >
      {photoPreview ? (
        <Box
          component="img"
          src={photoPreview}
          alt="Aperçu de l'image"
          sx={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
          }}
        />
      ) : (
        <p>Aucun fichier sélectionné</p>
      )}
    </Box>
    <RadioGroup
      value={selectedSource}
      onChange={(e) => setSelectedSource(e.target.value)}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <FormControlLabel
          value="computer"
          control={<Radio />}
          label="À partir de votre ordinateur"
          sx={{
            whiteSpace: 'wrap',
            marginBottom: 0,
          }}
        />
        {selectedSource === 'computer' && (
          <Button
            component="label"
            variant="contained"
            startIcon={<CloudUploadIcon />}
          >
            Importer
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleFileChange}
            />
          </Button>
        )}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <FormControlLabel
          value="gallery"
          control={<Radio />}
          label="À partir de la galerie d'images"
          sx={{
            whiteSpace: 'wrap',
            marginBottom: 0,
          }}
        />
        {selectedSource === 'gallery' && (
          <Button
            variant="contained"
            startIcon={<CollectionsIcon />}
            onClick={handleOpenGallery}
          >
            Galerie
          </Button>
        )}
      </Box>
    </RadioGroup>
    <ImageGallery
      open={openGallery}
      onClose={handleCloseGallery}
      onSelectImage={handleSelectImage}
      photos={photos}
    />
  </Box>
);

export default ImageUploader;
