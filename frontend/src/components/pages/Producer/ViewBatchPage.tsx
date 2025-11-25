import { useContext, useEffect, useState } from 'react';
import {
  fetchBatchesByProducer,
  updatePhoto,
} from '../../../services/batchService';
import { fetchStockByBatchId } from '../../../services/stockService';
import { Batch, Stock, BatchContextType } from '../../../types';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  IconButton,
  Popover,
  Button,
  Grid,
  Alert,
} from '@mui/material';
import {
  Edit,
  CloudUpload,
  Collections,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import ImageGallery from '../../ImageGallery/ImageGallery';
import { UserContext } from '../../../contexts/UserContext';
import { BatchContext } from '../../../contexts/BatchContext';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
dayjs.locale('fr');

// Function that translates the statuts in french
const translateStatus = (status: string): string => {
  const statusMap: { [key: string]: string } = {
    ACCEPTED: 'Accepté',
    DENIED: 'Refusé',
    PENDING: 'En attente',
  };
  return statusMap[status] || status; // Returns the original status if no translation is found
};

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const ViewBatchPage = () => {
  const { userDetails } = useContext(UserContext); // Retrieve the logged-in user
  const { photos, fetchPhotos }: BatchContextType = useContext(BatchContext);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [stock, setStockData] = useState<{ [key: number]: Stock | null }>({});
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const user = userDetails;
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [openGallery, setOpenGallery] = useState(false);
  const [photo, setPhoto] = useState<File | undefined>(undefined);
  const [previewPhotos, setPreviewPhotos] = useState<{
    [key: number]: string | null;
  }>({}); // preview by batchId
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null); // Batch ID for the selected batch
  const [isPhotoSelected, setIsPhotoSelected] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Function to handle opening the Popover
  const handlePopoverOpen = (
    event: React.MouseEvent<HTMLElement>,
    batchId: number,
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedBatchId(batchId); // stock the selected batchId
  };

  // Function to handle closing the Popover
  const handlePopoverClose = () => {
    setAnchorEl(null);
    setSelectedBatchId(null);
    setIsPhotoSelected(false);
  };

  const handleOpenGallery = async () => {
    setOpenGallery(true);

    await fetchPhotos();
  };

  const handleCloseGallery = () => {
    setOpenGallery(false);
  };

  const handleSelectImage = (src: string) => {
    if (selectedBatchId !== null) {
      setPreviewPhotos((prev) => ({
        ...prev,
        [selectedBatchId]: src, // Set the selected image as preview for the batchId
      }));
      setIsPhotoSelected(true);
      setPhoto(undefined); // reset the photo state
      setOpenGallery(false); // close the gallery
    }
  };

  const handleConfirmPhoto = async () => {
    if (selectedBatchId !== null) {
      try {
        const previewPhoto = previewPhotos[selectedBatchId];
        let updatedBatch: Batch | null = null;

        if (previewPhoto && photo) {
          // upload a new image
          updatedBatch = await updatePhoto(selectedBatchId, null, photo);
        } else if (previewPhoto) {
          // select an existing image from the gallery
          const selectedPhoto = photos.find((p) => p.path === previewPhoto);
          if (selectedPhoto) {
            updatedBatch = await updatePhoto(
              selectedBatchId,
              selectedPhoto.photoId ?? 0,
              null,
            );
          }
        }

        if (updatedBatch) {
          // update the previewPhotos state with the new image URL
          setPreviewPhotos((prev) => ({
            ...prev,
            [selectedBatchId]: updatedBatch?.photo?.path || null, // uses the new image URL
          }));
          console.log('Photo mise à jour avec succès');
          setSuccessMessage('Photo mise à jour avec succès.');
          setTimeout(() => setSuccessMessage(null), 10000);
        }

        // set the state to initial values
        setPhoto(undefined);
        setIsPhotoSelected(false);
        setSelectedBatchId(null);
        setAnchorEl(null); // close the Popover
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la photo :', error);
      }
    }
  };

  const handleCancelPhoto = () => {
    if (selectedBatchId !== null) {
      setPreviewPhotos((prev) => ({
        ...prev,
        [selectedBatchId]: null, // set the preview to null
      }));
    }
    setIsPhotoSelected(false); // set the photo selection state to false
    setPhoto(undefined); // set the photo state to undefined
    setAnchorEl(null); // close the Popover
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && selectedBatchId !== null) {
      const file = e.target.files[0];
      setPhoto(file); // store the file in the state
      setPreviewPhotos((prev) => ({
        ...prev,
        [selectedBatchId]: URL.createObjectURL(file), // create a preview URL for the file
      }));
      setIsPhotoSelected(true);
    }
  };

  const isPopoverOpen = Boolean(anchorEl);

  useEffect(() => {
    const loadBatches = async () => {
      if (!user?.userId) {
        setError('Utilisateur non authentifié.');
        return;
      }

      try {
        const data = await fetchBatchesByProducer(user.userId); // Use the producer's ID from the context
        setBatches(data);

        // Fetch stock data for each batch
        const stockPromises = data.map(async (batch) => {
          try {
            const stock = await fetchStockByBatchId(batch.batchId);
            return { batchId: batch.batchId, stock: stock[0] || null };
          } catch {
            return { batchId: batch.batchId, stock: null };
          }
        });

        const stockResults = await Promise.all(stockPromises);

        // Create a stock map with batchId as keys
        const stockMap = stockResults.reduce(
          (acc, { batchId, stock }) => {
            acc[batchId] = stock;
            return acc;
          },
          {} as { [key: number]: Stock | null },
        );

        setStockData(stockMap); // Save the stock map
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Une erreur est survenue lors du chargement des lots.');
        }
      }
    };

    loadBatches();
  }, [user]);

  // Function to handle tab change
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue); // Update the tabValue state
  };

  // Filter batches by status
  const pendingBatches = batches
    .filter((batch) => batch.status === 'PENDING')
    .sort(
      (a, b) =>
        new Date(b.proposalDate).getTime() - new Date(a.proposalDate).getTime(),
    );

  const acceptedBatches = batches
    .filter(
      (batch) =>
        batch.status === 'ACCEPTED' &&
        batch.quantity !== stock[batch.batchId]?.quantitySold,
    )
    .sort(
      (a, b) =>
        new Date(b.proposalDate).getTime() - new Date(a.proposalDate).getTime(),
    );

  const deniedBatches = batches
    .filter((batch) => batch.status === 'DENIED')
    .sort(
      (a, b) =>
        new Date(b.proposalDate).getTime() - new Date(a.proposalDate).getTime(),
    );

  const oldBatches = batches
    .filter(
      (batch) =>
        batch.status === 'ACCEPTED' &&
        batch.quantity === stock[batch.batchId]?.quantitySold,
    )
    .sort(
      (a, b) =>
        new Date(b.proposalDate).getTime() - new Date(a.proposalDate).getTime(),
    );

  if (error) {
    return (
      <Box sx={{ padding: 2 }}>
        <Typography color="error" variant="h6">
          {error}
        </Typography>
      </Box>
    );
  }

  const renderBatchTable = (batchList: Batch[]) => (
    <TableContainer component={Paper}>
      <Table
        sx={{
          '& th, & td': {
            textAlign: 'center',
            verticalAlign: 'middle',
          },
        }}
      >
        <TableHead
          sx={{
            '& th': {
              fontSize: '1rem',
              fontWeight: 'bold',
              width: '10%',
            },
          }}
        >
          <TableRow>
            <TableCell>Photo</TableCell>
            <TableCell>Date de proposition</TableCell>
            <TableCell>Nom du produit</TableCell>
            <TableCell>Prix unitaire</TableCell>
            <TableCell>Quantité</TableCell>
            <TableCell>Statut</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {batchList.map((batch) => (
            <TableRow key={batch.batchId}>
              <TableCell>
                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                  <Box
                    sx={{
                      maxWidth: 90,
                      height: 90,
                      margin: '0 auto',
                      display: 'flex',
                    }}
                  >
                    <img
                      src={previewPhotos[batch.batchId] || batch.photo?.path}
                      alt={batch.product.name}
                      style={{
                        objectFit: 'contain',
                        maxHeight: '100%',
                        maxWidth: '100%',
                        borderRadius: '4px',
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        backgroundColor: 'white',
                        boxShadow: 1,
                      }}
                      onClick={(e) => handlePopoverOpen(e, batch.batchId)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <Popover
                      open={isPopoverOpen}
                      anchorEl={anchorEl}
                      onClose={handlePopoverClose} // Close the Popover
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                      }}
                    >
                      <Grid
                        sx={{
                          padding: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <Button
                          component="label"
                          variant="contained"
                          startIcon={<CloudUpload />}
                        >
                          Importer
                          <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={handleFileChange}
                          />
                        </Button>
                        <Button
                          variant="contained"
                          startIcon={<Collections />}
                          onClick={handleOpenGallery}
                        >
                          Galerie
                        </Button>
                        {/* Image Gallery */}
                        <ImageGallery
                          open={openGallery}
                          onClose={handleCloseGallery}
                          onSelectImage={handleSelectImage}
                          photos={photos}
                        />
                        {isPhotoSelected && (
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <IconButton
                              color="primary"
                              onClick={handleConfirmPhoto}
                              size="small"
                            >
                              <CheckCircle fontSize="large" />
                            </IconButton>
                            <IconButton
                              color="secondary"
                              onClick={handleCancelPhoto}
                              size="small"
                            >
                              <Cancel fontSize="large" />
                            </IconButton>
                          </Box>
                        )}
                      </Grid>
                    </Popover>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                {new Date(batch.proposalDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell>{batch.product.name}</TableCell>
              <TableCell align="right">
                {batch.unitPrice} € / {batch.product.unit.symbol}
              </TableCell>
              <TableCell align="right">
                {batch.quantity ?? 'N/A'}{' '}
                {batch.product.unit.label.toLowerCase()}s
              </TableCell>
              <TableCell align="right">
                {translateStatus(batch.status)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderAcceptedBatchTable = (batchList: Batch[]) => (
    <TableContainer component={Paper}>
      <Table
        sx={{
          '& th, & td': {
            textAlign: 'center',
            verticalAlign: 'middle',
          },
        }}
      >
        <TableHead
          sx={{
            '& th': {
              fontSize: '1rem',
              fontWeight: 'bold',
            },
          }}
        >
          <TableRow>
            <TableCell>Photo</TableCell>
            <TableCell>Date de proposition</TableCell>
            <TableCell>Nom du produit</TableCell>

            <TableCell>Date disponibilité</TableCell>
            <TableCell>Date livraison</TableCell>

            <TableCell>Quantité proposée</TableCell>
            <TableCell>Quantité vendue</TableCell>
            <TableCell>Quantité réservée</TableCell>
            <TableCell>Quantité retirée</TableCell>

            <TableCell>Quantité disponible</TableCell>

            <TableCell>Prix unitaire</TableCell>
            <TableCell>Statut</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {batchList.map((batch) => (
            <TableRow key={batch.batchId}>
              <TableCell>
                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                  <Box
                    sx={{
                      maxWidth: 90,
                      height: 90,
                      margin: '0 auto',
                      display: 'flex',
                    }}
                  >
                    <img
                      src={previewPhotos[batch.batchId] || batch.photo?.path}
                      alt={batch.product.name}
                      style={{
                        objectFit: 'contain',
                        maxHeight: '100%',
                        maxWidth: '100%',
                        borderRadius: '4px',
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        backgroundColor: 'white',
                        boxShadow: 1,
                      }}
                      onClick={(e) => handlePopoverOpen(e, batch.batchId)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <Popover
                      open={isPopoverOpen}
                      anchorEl={anchorEl}
                      onClose={handlePopoverClose} // Close the Popover
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'bottom',
                        horizontal: 'left',
                      }}
                    >
                      <Grid
                        sx={{
                          padding: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        <Button
                          component="label"
                          variant="contained"
                          startIcon={<CloudUpload />}
                        >
                          Importer
                          <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={handleFileChange}
                          />
                        </Button>
                        <Button
                          variant="contained"
                          startIcon={<Collections />}
                          onClick={handleOpenGallery}
                        >
                          Galerie
                        </Button>
                        {/* Image Gallery */}
                        <ImageGallery
                          open={openGallery}
                          onClose={handleCloseGallery}
                          onSelectImage={handleSelectImage}
                          photos={photos}
                        />
                        {isPhotoSelected && (
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <IconButton
                              color="primary"
                              onClick={handleConfirmPhoto}
                              size="small"
                            >
                              <CheckCircle fontSize="large" />
                            </IconButton>
                            <IconButton
                              color="secondary"
                              onClick={handleCancelPhoto}
                              size="small"
                            >
                              <Cancel fontSize="large" />
                            </IconButton>
                          </Box>
                        )}
                      </Grid>
                    </Popover>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                {new Date(batch.proposalDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell>{batch.product.name}</TableCell>
              <TableCell>
                {new Date(batch.availabilityDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell
                sx={{
                  color: batch.deliveryDate ? 'inherit' : 'orange', // Orange si pas de date
                }}
              >
                {' '}
                {batch.deliveryDate
                  ? dayjs(batch.deliveryDate).format('DD/MM/YYYY')
                  : 'En attente de livraison'}
              </TableCell>
              <TableCell align="right">
                {batch.quantity ?? 'N/A'}{' '}
                {batch.product.unit.label.toLowerCase()}s
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color:
                    stock[batch.batchId]?.quantitySold !== null &&
                    stock[batch.batchId]?.quantitySold !== undefined
                      ? 'inherit'
                      : 'orange',
                }}
              >
                {stock[batch.batchId]?.quantitySold !== undefined &&
                stock[batch.batchId]?.quantitySold !== null
                  ? stock[batch.batchId]?.quantitySold
                  : 'En attente de livraison'}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color:
                    stock[batch.batchId]?.reservedQuantity !== null &&
                    stock[batch.batchId]?.reservedQuantity !== undefined
                      ? 'inherit'
                      : 'orange',
                }}
              >
                {stock[batch.batchId]?.reservedQuantity !== undefined &&
                stock[batch.batchId]?.reservedQuantity !== null
                  ? stock[batch.batchId]?.reservedQuantity
                  : 'En attente de livraison'}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color:
                    stock[batch.batchId]?.quantityWithdrawn !== null &&
                    stock[batch.batchId]?.quantityWithdrawn !== undefined
                      ? 'inherit'
                      : 'orange',
                }}
              >
                {stock[batch.batchId]?.quantityWithdrawn !== undefined &&
                stock[batch.batchId]?.quantityWithdrawn !== null
                  ? stock[batch.batchId]?.quantityWithdrawn
                  : 'En attente de livraison'}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color:
                    stock[batch.batchId]?.availableQuantity !== null &&
                    stock[batch.batchId]?.availableQuantity !== undefined
                      ? 'inherit'
                      : 'orange',
                }}
              >
                {stock[batch.batchId]?.availableQuantity !== undefined &&
                stock[batch.batchId]?.availableQuantity !== null
                  ? stock[batch.batchId]?.availableQuantity
                  : 'En attente de livraison'}
              </TableCell>
              <TableCell align="right">
                {batch.unitPrice} € / {batch.product.unit.symbol}
              </TableCell>
              <TableCell align="right">
                {translateStatus(batch.status)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  const renderOldBatchTable = (batchList: Batch[]) => (
    <TableContainer component={Paper}>
      <Table
        sx={{
          '& th, & td': {
            textAlign: 'center',
            verticalAlign: 'middle',
          },
        }}
      >
        <TableHead
          sx={{
            '& th': {
              fontSize: '1rem',
              fontWeight: 'bold',
              width: '10%',
            },
          }}
        >
          <TableRow>
            <TableCell>Photo</TableCell>
            <TableCell>Date de proposition</TableCell>
            <TableCell>Nom du produit</TableCell>

            <TableCell>Date disponibilité</TableCell>
            <TableCell>Date livraison</TableCell>

            <TableCell>Quantité proposée</TableCell>
            <TableCell>Quantité vendue</TableCell>
            <TableCell>Quantité retirée</TableCell>

            <TableCell align="right">Prix unitaire</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {batchList.map((batch) => (
            <TableRow key={batch.batchId}>
              <TableCell>
                <Box
                  sx={{
                    maxWidth: 90,
                    height: 90,
                    margin: '0 auto',
                    display: 'flex',
                  }}
                >
                  <img
                    src={batch.photo?.path}
                    alt={batch.product.name}
                    style={{
                      objectFit: 'contain',
                      maxHeight: '100%',
                      maxWidth: '100%',
                    }}
                  />
                </Box>
              </TableCell>
              <TableCell>
                {new Date(batch.proposalDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell>{batch.product.name}</TableCell>
              <TableCell>
                {new Date(batch.availabilityDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell>
                {dayjs(batch.deliveryDate).format('DD/MM/YYYY')}
              </TableCell>
              <TableCell>
                {batch.quantity ?? 'N/A '}{' '}
                {batch.product.unit.label.toLowerCase()}s
              </TableCell>
              <TableCell>
                {stock[batch.batchId]?.quantitySold ?? 'N/A'}
              </TableCell>
              <TableCell>
                {stock[batch.batchId]?.quantityWithdrawn ?? 'N/A'}
              </TableCell>
              <TableCell align="right">
                {batch.unitPrice} € / {batch.product.unit.symbol}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box sx={{ padding: 2 }}>
      {successMessage && (
        <Alert
          severity="success"
          onClose={() => setSuccessMessage(null)}
          sx={{ marginBottom: 2 }}
        >
          {successMessage}
        </Alert>
      )}
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        Mes Lots
      </Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="Tabs for viewing batches by status"
          centered
        >
          <Tab label="En attente" {...a11yProps(0)} />
          <Tab label="Acceptés" {...a11yProps(1)} />
          <Tab label="Refusés" {...a11yProps(2)} />
          <Tab label="Anciens" {...a11yProps(3)} />
        </Tabs>
      </Box>
      {/* Tab for "Pending" batches */}
      <TabPanel value={tabValue} index={0}>
        {pendingBatches.length > 0 ? (
          renderBatchTable(pendingBatches)
        ) : (
          <Typography variant="body1">Aucun lot en attente trouvé.</Typography>
        )}
      </TabPanel>
      {/* Tab for "Accepted" batches */}
      <TabPanel value={tabValue} index={1}>
        {acceptedBatches.length > 0 ? (
          renderAcceptedBatchTable(acceptedBatches)
        ) : (
          <Typography variant="body1">Aucun lot accepté trouvé.</Typography>
        )}
      </TabPanel>
      {/* Tab for "Denied" batches */}
      <TabPanel value={tabValue} index={2}>
        {deniedBatches.length > 0 ? (
          renderBatchTable(deniedBatches)
        ) : (
          <Typography variant="body1">Aucun lot refusé trouvé.</Typography>
        )}
      </TabPanel>
      {/* Tab for "Old" batches */}
      <TabPanel value={tabValue} index={3}>
        {oldBatches.length > 0 ? (
          renderOldBatchTable(oldBatches)
        ) : (
          <Typography variant="body1">Aucun lot ancien trouvé.</Typography>
        )}
      </TabPanel>
    </Box>
  );
};

export default ViewBatchPage;
