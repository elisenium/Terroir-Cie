import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  OutlinedInput,
  InputAdornment,
  FormControl,
  InputLabel,
  Alert,
} from '@mui/material';
import { useState, useContext } from 'react';
import { UserContext } from '../../../contexts/UserContext';
import { BatchContext } from '../../../contexts/BatchContext';
import {
  ProductType,
  Unit,
  UserContextType,
  NewBatch,
  Photo,
  BatchContextType,
} from '../../../types';
import { addUnit, addBatch } from '../../../services/batchService';
import { onlyAllowNumbers, normalizeSearchV2 } from '../../../utils/utils';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.locale('fr');
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault('Europe/Paris');

import ProductAutocomplete from '../../Autocomplete/ProductAutocomplete/ProductAutocomplete';
import ProductTypeAutocomplete from '../../Autocomplete/ProductTypeAutocomplete/ProductTypeAutocomplete';
import UnitAutocomplete from '../../Autocomplete/UnitAutocomplete/UnitAutocomplete';
import ImageUploader from '../../ImageUploader/ImageUploader';
import AvailabilityDatePicker from '../../DatePicker/AvailabilityDatePicker';

const BatchCreationPage = () => {
  const { userDetails }: UserContextType = useContext(UserContext);
  const {
    productTypes,
    units,
    products,
    photos,
    addUnitToContext,
    fetchProductTypes,
    fetchUnits,
    fetchProducts,
    fetchPhotos,
  }: BatchContextType = useContext(BatchContext);

  const isProducer = userDetails?.role === 'PRODUCER';
  const userId = isProducer ? userDetails.userId : null;

  const [productName, setProductName] = useState('');
  const [productType, setProductType] = useState<ProductType | null>(null);
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState<Unit | null>(null);
  const [unitPrice, setUnitPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [availabilityDate, setAvailabilityDate] = useState(
    dayjs().add(3, 'day'),
  );
  const [photo, setPhoto] = useState<File | undefined>(undefined);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [photosToUpload, setPhotosToUpload] = useState<Photo[]>([]);
  const [openGallery, setOpenGallery] = useState(false);
  const [unitName, setUnitName] = useState('');
  const [unitSymbol, setUnitSymbol] = useState('');
  const [addNewUnit, setAddNewUnit] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [warningMessage, setWarningMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedSource, setSelectedSource] = useState<string>('computer');
  const [isKnownProduct, setIsKnownProduct] = useState(false);

  const minAvailabilityDate = dayjs().add(3, 'day');

  const extractFileNameWithoutExtension = (url: string): string => {
    const basePath =
      'https://imagestorage19.blob.core.windows.net/dev19/assets/images/';
    const fileName = url.replace(basePath, '');
    return fileName.replace(/\.[^/.]+$/, ''); // supprime extension
  };

  const handleOpenGallery = async () => {
    if (!productName.trim()) {
      fetchPhotos();
      setPhotosToUpload(photos);
      setOpenGallery(true);
      return;
    }
    const filteredPhotos = photos.filter((photo) => {
      const normalizedProductName = normalizeSearchV2(
        productName || '',
      ).replace(/\s+/g, '');
      const normalizedFileName = normalizeSearchV2(
        extractFileNameWithoutExtension(photo.path || ''),
      ).replace(/\s+/g, '');
      const normalizedDescription = normalizeSearchV2(
        photo.description || '',
      ).replace(/\s+/g, '');

      return (
        normalizedFileName.startsWith(normalizedProductName) ||
        normalizedDescription.includes(normalizedProductName)
      );
    });

    setPhotosToUpload(filteredPhotos);
    setOpenGallery(true);
  };

  const handleCloseGallery = () => {
    setOpenGallery(false);
  };

  const handleSelectImage = (src: string, photoId: number) => {
    const photo = photos.find((p) => p.photoId === photoId);
    if (photo) {
      setSelectedPhoto(photo); // To stock the selected photo
      setPhotoPreview(src); // To define the preview image
      setPhoto(undefined); // To remove the file input if any has been selected before
      setOpenGallery(false); // To close the gallery
    }
  };

  const handleProductNameChange = (value: string) => {
    setProductName(value);

    if (value.trim()) {
      fetchPhotos();
    }

    // Checks if the name matches
    const matchedProduct = products.find(
      (product) => product.name.toLowerCase() === value.toLowerCase(),
    );

    if (matchedProduct) {
      setProductName(matchedProduct.name);
      setProductType(matchedProduct.type);
      setDescription(matchedProduct.description);
      setUnit(matchedProduct.unit);
      setIsKnownProduct(true);
    } else {
      setProductType(null);
      setDescription('');
      setUnit(null);
      setIsKnownProduct(false);
    }
  };

  const handleProductSelection = (selectedProduct: string | null) => {
    if (!selectedProduct) return;

    const matchedProduct = products.find(
      (product) => product.name.toLowerCase() === selectedProduct.toLowerCase(),
    );

    if (matchedProduct) {
      setProductName(matchedProduct.name);
      setProductType(matchedProduct.type);
      setDescription(matchedProduct.description);
      setUnit(matchedProduct.unit);
      setIsKnownProduct(true);
    } else {
      setIsKnownProduct(false);
    }
  };

  const handleProductBlur = () => {
    // Fills up automatically if product found in the system
    const matchedProduct = products.find(
      (product) => product.name.toLowerCase() === productName.toLowerCase(),
    );

    if (matchedProduct) {
      setProductType(matchedProduct.type);
      setDescription(matchedProduct.description);
    }
  };

  const handleInputChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value);
    };

  const handleAvailabilityDateChange = (newValue: dayjs.Dayjs | null) => {
    if (newValue && newValue.isBefore(minAvailabilityDate, 'day')) {
      setAvailabilityDate(minAvailabilityDate); // Reinitialize the minimum authorized date
      setErrorMessage(
        `La date de disponibilité ne peut pas être antérieure au ${minAvailabilityDate.format(
          'DD/MM/YYYY',
        )}.`,
      );
    } else {
      setAvailabilityDate(newValue ?? minAvailabilityDate);
      setErrorMessage(''); // Clear the error message if the date is valid
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (
      !unit ||
      !productType ||
      !productName ||
      !unitPrice ||
      !quantity ||
      !availabilityDate ||
      (!photo && !selectedPhoto)
    ) {
      setErrorMessage('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    try {
      const newBatch: NewBatch = {
        productName,
        productDescription: description,
        productType: productType.productTypeId ?? 0,
        productUnit: unit.unitId ?? 0,
        producerId: userId ?? 0,
        unitPrice: parseFloat(unitPrice.replace(',', '.')),
        quantity: parseInt(quantity, 10),
        availabilityDate: availabilityDate
          .tz('Europe/Brussels', true)
          .format('YYYY-MM-DD'),
        image: photo,
        photoId: selectedPhoto?.photoId ?? 0,
      };

      await addBatch(newBatch);
      console.log(newBatch);
      setSuccessMessage('Lot ajouté avec succès.');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      resetForm();
    } catch (error) {
      console.error('Erreur lors de l’ajout du lot :', error);
      setErrorMessage('Une erreur est survenue lors de l’ajout du lot.');
    }
  };

  const resetForm = () => {
    setProductName('');
    setProductType(null);
    setDescription('');
    setUnit(null);
    setUnitPrice('');
    setQuantity('');
    setAvailabilityDate(dayjs().add(3, 'day'));
    setPhoto(undefined);
    setErrorMessage('');
    setWarningMessage('');
    setPhotoPreview(null);
    setSelectedPhoto(null);
    setAddNewUnit(false);
    setSelectedSource('computer');
  };

  const handleAddGenericUnit = async (
    name: string,
    symbol: string,
    setName: React.Dispatch<React.SetStateAction<string>>,
    setSymbol: React.Dispatch<React.SetStateAction<string>>,
    setAddNew: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
    if (!name || !symbol) {
      setErrorMessage('Veuillez remplir le nom et le symbole de l’unité.');
      return;
    }

    try {
      const newUnit = await addUnit({
        label: name,
        symbol: symbol,
      });

      addUnitToContext(newUnit);
      setSuccessMessage('Unité ajoutée avec succès.');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      setAddNew(false); // Hide fields after adding
      setName(''); // Reset name field
      setSymbol(''); // Reset symbol field
    } catch (error) {
      console.error('Erreur lors de l’ajout de l’unité :', error);
      setErrorMessage('Cette unité existe déjà. Veuillez en entrer une autre.');
    }
  };

  const handleAddUnit = () => {
    handleAddGenericUnit(
      unitName,
      unitSymbol,
      setUnitName,
      setUnitSymbol,
      setAddNewUnit,
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file)); // Generate a preview URL
    }
  };

  const capitalizeWords = (value: string) =>
    value
      .toLowerCase() // Convert the entire string to lowercase first
      .replace(/(^\p{L})|(\s\p{L})/gu, (match) => match.toUpperCase()); // Capitalize the first letter of each word

  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          margin: 'auto',
          marginTop: 1,
          marginBottom: 1,
          padding: 3,
          backgroundColor: 'white',
          boxShadow: 2,
          width: '90%',
        }}
      >
        <Typography variant="h4" component="h4" align="center" gutterBottom>
          Proposer un lot
        </Typography>

        {/* Alerts */}
        {successMessage && (
          <Alert
            severity="success"
            onClose={() => setSuccessMessage('')}
            sx={{ marginBottom: 2 }}
          >
            {successMessage}
          </Alert>
        )}
        {warningMessage && (
          <Alert
            severity="warning"
            onClose={() => setWarningMessage('')}
            sx={{ marginBottom: 2 }}
          >
            {warningMessage}
          </Alert>
        )}
        {errorMessage && (
          <Alert
            severity="error"
            onClose={() => setErrorMessage('')}
            sx={{ marginBottom: 2 }}
          >
            {errorMessage}
          </Alert>
        )}

        <Grid container spacing={2}>
          {/* Left Column: Form */}
          <Grid item xs={6}>
            <FormControl fullWidth variant="outlined" size="small">
              <form onSubmit={handleSubmit}>
                <Grid container spacing={2} sx={{ marginBottom: 2 }}>
                  <Grid item xs={12}>
                    <ProductAutocomplete
                      products={products}
                      productName={productName}
                      onProductNameChange={handleProductNameChange}
                      onProductSelection={handleProductSelection}
                      onProductBlur={handleProductBlur}
                      fetchProducts={fetchProducts}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <ProductTypeAutocomplete
                      productTypes={productTypes}
                      productType={productType}
                      onProductTypeChange={setProductType}
                      fetchProductTypes={fetchProductTypes}
                      disabled={isKnownProduct}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      id="description"
                      name="description"
                      label="Description du produit*"
                      variant="outlined"
                      size="small"
                      multiline
                      rows={2}
                      value={description}
                      onChange={handleInputChange(setDescription)}
                      inputProps={{ maxLength: 120 }}
                      InputProps={{
                        endAdornment: (
                          <Box
                            sx={{
                              fontSize: '0.8rem',
                              color:
                                description.length === 120 ? 'red' : 'gray',
                              marginRight: 0,
                              alignSelf: 'flex-end',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {120 - description.length === 1
                              ? '1 caractère'
                              : 120 - description.length < 1
                                ? 'Max. atteint'
                                : `${120 - description.length} caractères`}
                          </Box>
                        ),
                      }}
                      disabled={
                        !!products.find(
                          (product) =>
                            product.name.toLowerCase() ===
                            productName.toLowerCase(),
                        )
                      } // Disable if product is found
                    />
                  </Grid>
                  <Grid item xs={3.5}>
                    <TextField
                      fullWidth
                      id="unitPrice"
                      name="unitPrice"
                      label="Prix*"
                      variant="outlined"
                      helperText="Exemple : 2,50 €"
                      size="small"
                      type="text"
                      value={unitPrice}
                      onChange={(e) => {
                        const value = e.target.value;

                        if (/^\d*,?\d{0,2}$/.test(value)) {
                          setUnitPrice(value);
                        }
                      }}
                      inputProps={{
                        inputMode: 'decimal',
                      }}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            € {unit ? `/ ${unit.symbol}` : ''}
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={3}>
                    <UnitAutocomplete
                      units={units}
                      unit={unit}
                      onUnitChange={setUnit}
                      fetchUnits={fetchUnits}
                      setAddNewUnit={setAddNewUnit}
                      setUnitName={setUnitName}
                      setUnitSymbol={setUnitSymbol}
                      disabled={isKnownProduct}
                    />
                  </Grid>

                  <Grid item xs={2}>
                    {addNewUnit && (
                      <TextField
                        fullWidth
                        id="unitName"
                        name="unitName"
                        label="Nom"
                        variant="outlined"
                        size="small"
                        type="text"
                        value={unitName}
                        onChange={handleInputChange(setUnitName)}
                        onBlur={(e) =>
                          setUnitName(capitalizeWords(e.target.value))
                        } // Capitalize on blur
                      />
                    )}
                  </Grid>
                  <Grid item xs={2}>
                    {addNewUnit && (
                      <TextField
                        fullWidth
                        id="unitSymbol"
                        name="unitSymbol"
                        label="Symbole"
                        variant="outlined"
                        size="small"
                        type="text"
                        value={unitSymbol}
                        onChange={handleInputChange(setUnitSymbol)}
                      />
                    )}
                  </Grid>
                  <Grid item xs={1.5}>
                    {addNewUnit && (
                      <Button
                        type="button"
                        variant="contained"
                        color="primary"
                        size="large"
                        fullWidth
                        sx={{
                          height: '40px', // Match the height of the TextField
                          backgroundColor: 'primary.main',
                          color: 'white',
                          fontWeight: 'bold',
                          padding: '0 16px', // Adjust padding for consistent spacing
                          borderRadius: '8px',
                          textTransform: 'none', // Prevent uppercase text
                          boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)', // Add a subtle shadow
                          '&:hover': {
                            backgroundColor: 'primary.dark', // Darker shade on hover
                          },
                        }}
                        onClick={handleAddUnit}
                        aria-label="Ajouter une unité"
                        aria-describedby="outlined-weight-helper-text"
                      >
                        OK
                      </Button>
                    )}
                  </Grid>
                  <Grid item xs={3.5}>
                    <FormControl fullWidth variant="outlined" size="small">
                      <InputLabel htmlFor="quantity">Quantité*</InputLabel>
                      <OutlinedInput
                        id="quantity"
                        name="quantity"
                        type="number"
                        value={quantity}
                        onChange={(e) => {
                          const sanitizedValue = onlyAllowNumbers(
                            e.target.value,
                          );
                          setQuantity(sanitizedValue);
                        }}
                        onInput={(e) => {
                          const input = e.target as HTMLInputElement;
                          input.value = input.value.replace(/[^0-9]/g, '');
                        }}
                        onBlur={(e) => {
                          const value = Number(e.target.value);
                          if (!value || isNaN(value) || value <= 0) {
                            setQuantity('1');
                          }
                        }}
                        label="Quantité*"
                        endAdornment={
                          <InputAdornment position="end">
                            {unit ? `${unit.symbol}` : ''}
                          </InputAdornment>
                        }
                        aria-describedby="outlined-weight-helper-text"
                        inputProps={{
                          min: 1,
                          step: 1,
                        }}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={3.5}>
                    <AvailabilityDatePicker
                      availabilityDate={availabilityDate}
                      minAvailabilityDate={minAvailabilityDate}
                      onDateChange={handleAvailabilityDateChange}
                    />
                  </Grid>
                </Grid>
              </form>
            </FormControl>
          </Grid>
          {/* Right Column: Form */}
          <Grid item xs={6}>
            <ImageUploader
              photoPreview={photoPreview}
              selectedSource={selectedSource}
              setSelectedSource={setSelectedSource}
              handleFileChange={handleFileChange}
              openGallery={openGallery}
              handleOpenGallery={handleOpenGallery}
              handleCloseGallery={handleCloseGallery}
              handleSelectImage={handleSelectImage}
              photos={productName ? photosToUpload : photos}
            />
          </Grid>
        </Grid>
        <Box>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            onClick={handleSubmit}
            fullWidth
          >
            Confirmer
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default BatchCreationPage;
