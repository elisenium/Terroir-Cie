import { useContext, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Tooltip,
  TextField,
  InputAdornment,
  Grid,
  Divider,
  Alert,
  IconButton,
  Stack,
} from '@mui/material';
import { Edit, ContentCopy } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { UserContext } from '../../../contexts/UserContext';
import { BatchContext } from '../../../contexts/BatchContext';
import { generateRandomCode as generateRandomCodeService } from '../../../services/managerService';
import { ProductType } from '../../../types';
import ProductTypeAutocomplete from '../../Autocomplete/ProductTypeAutocomplete/ProductTypeAutocomplete';

const ConfigurationPage = () => {
  const theme = useTheme();
  const [shortUrl, setShortUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [newType, setNewType] = useState('');
  const [updatedLabel, setUpdatedLabel] = useState('');
  const [selectedType, setSelectedType] = useState<ProductType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { userDetails, authenticatedUser } = useContext(UserContext);
  const {
    productTypes,
    createProductType,
    updateProductType,
    fetchProductTypes,
  } = useContext(BatchContext);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const generateRandomCode = async () => {
    if (!authenticatedUser || !userDetails?.email) {
      console.error('Utilisateur ou email introuvable');
      return;
    }

    try {
      const code = await generateRandomCodeService(
        authenticatedUser.token,
        userDetails.email,
      );
      setShortUrl(code);
    } catch (err) {
      console.error('Erreur lors de la génération du code bénévole :', err);
    }
  };

  const handleAddProductType = async () => {
    if (!newType) {
      setError('Le champ "Nouveau type de produit" est vide.');
      return;
    }

    if (
      productTypes.some(
        (type) => type.label.toLowerCase() === newType.toLowerCase(),
      )
    ) {
      setError('Ce type de produit existe déjà.');
      return;
    }

    try {
      await createProductType({ label: newType });
      setSuccess('Type de produit ajouté avec succès.');
      setNewType('');
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Erreur lors de l’ajout du type de produit.');
      console.error('Erreur lors de l’ajout du type de produit :', error);
    }
  };

  const handleUpdateProductType = async () => {
    if (!selectedType || !updatedLabel) {
      setError(
        'Veuillez sélectionner un type de produit et entrer un nouveau nom.',
      );
      return;
    }

    if (
      productTypes.some(
        (type) =>
          type.label.toLowerCase() === updatedLabel.toLowerCase() &&
          type.label !== selectedType.label,
      )
    ) {
      setError('Un type de produit avec ce nom existe déjà.');
      return;
    }

    try {
      await updateProductType(selectedType.label, updatedLabel);
      setSelectedType(null);
      setUpdatedLabel('');
      setError(null);
      setSuccess('Type de produit mis à jour avec succès.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Erreur lors de la mise à jour du type de produit.');
      console.error(
        'Erreur lors de la mise à jour du type de produit :',
        error,
      );
    }
  };

  return (
    <Box
      sx={{ padding: 4, paddingBottom: 20, color: theme.palette.text.primary }}
    >
      <Typography variant="h4" gutterBottom align="center">
        Configuration
      </Typography>

      <Box
        sx={{
          margin: 'auto',
          marginTop: 1,
          marginBottom: 1,
          padding: 3,
          paddingBottom: 5,
          backgroundColor: 'white',
          boxShadow: 2,
          width: '90%',
          position: 'relative',
        }}
      >
        <Divider
          orientation="vertical"
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            borderLeftWidth: '3px',
            display: { xs: 'none', md: 'block' },
          }}
        />

        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} md={5}>
            <Typography variant="h6" gutterBottom align="center">
              Génération de codes bénévoles
            </Typography>
            <TextField
              label="Code bénévole"
              fullWidth
              value={shortUrl}
              onChange={(e) => setShortUrl(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title="Copier">
                      <IconButton onClick={handleCopy}>
                        <ContentCopy />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
            <Button
              fullWidth
              variant="contained"
              onClick={generateRandomCode}
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: '#fff',
              }}
            >
              {copied ? 'Code copié !' : 'Générer'}
            </Button>
          </Grid>
          <Grid item xs={12} md={1} />
          <Grid item xs={12} md={5}>
            <Typography variant="h6" gutterBottom align="center">
              Gestion des types de produits
            </Typography>
            {success && (
              <Alert
                severity="success"
                onClose={() => setSuccess(null)}
                sx={{ mb: 2 }}
              >
                {success}
              </Alert>
            )}
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Box mb={2}>
              <TextField
                fullWidth
                label="Nouveau type de produit"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                variant="outlined"
                sx={{ mb: 2 }}
              />
              <Button
                fullWidth
                variant="contained"
                onClick={handleAddProductType}
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: '#fff',
                }}
              >
                Ajouter
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Stack spacing={2}>
              <ProductTypeAutocomplete
                productTypes={productTypes}
                productType={selectedType}
                onProductTypeChange={(newValue) => {
                  setSelectedType(newValue);
                  setUpdatedLabel(newValue?.label || '');
                }}
                fetchProductTypes={fetchProductTypes}
                disabled={false}
              />

              {selectedType && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Nouveau nom du type"
                    value={updatedLabel}
                    onChange={(e) => setUpdatedLabel(e.target.value)}
                  />
                  <IconButton color="primary" onClick={handleUpdateProductType}>
                    <Edit />
                  </IconButton>
                </Box>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default ConfigurationPage;
