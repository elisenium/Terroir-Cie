import { useContext, useEffect, useState } from 'react';
import {
  fetchBatches,
  rejectBatch,
  acceptBatch,
  receiveBatch,
  // fetchBatchesOrderedByDeliveryDate,
} from '../../../services/batchService';
import { createNotification } from '../../../services/notificationService';
import { fetchStockByBatchId } from '../../../services/stockService';
import { Batch } from '../../../types';
import { Stock } from '../../../types';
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
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  useTheme,
  Alert,
} from '@mui/material';
import { UserContext } from '../../../contexts/UserContext';
import { translateStatus } from '../../../utils/utils';

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const BatchPage = () => {
  const { userDetails } = useContext(UserContext);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [stock, setStockData] = useState<{ [key: number]: Stock | null }>({});
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const user = userDetails;
  const theme = useTheme();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const currentDate = new Date();

  useEffect(() => {
    const loadBatches = async () => {
      if (!user?.userId) {
        setError('Utilisateur non authentifié.');
        return;
      }

      try {
        const data = await fetchBatches();
        setBatches(data);

        const stockPromises = data.map(async (batch) => {
          try {
            const stock = await fetchStockByBatchId(batch.batchId);
            return { batchId: batch.batchId, stock: stock[0] || null };
          } catch {
            return { batchId: batch.batchId, stock: null };
          }
        });

        const stockResults = await Promise.all(stockPromises);

        const stockMap = stockResults.reduce(
          (acc, { batchId, stock }) => {
            acc[batchId] = stock;
            return acc;
          },
          {} as { [key: number]: Stock | null },
        );

        setStockData(stockMap);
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

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenRejectDialog = (batchId: number) => {
    setSelectedBatchId(batchId);
    setRejectDialogOpen(true);
  };

  const handleRejectBatch = async () => {
    if (!selectedBatchId) return;

    try {
      await rejectBatch(selectedBatchId, userDetails?.userId || 0);

      await createNotification(selectedBatchId, rejectReason);

      setRejectDialogOpen(false);
      setRejectReason('');
      setBatches((prevBatches) =>
        prevBatches.map((batch) =>
          batch.batchId === selectedBatchId
            ? { ...batch, status: 'DENIED' }
            : batch,
        ),
      );
    } catch (error) {
      console.error('Erreur lors du refus du lot :', error);
    }
  };

  const handleAcceptBatch = async (batchId: number) => {
    if (!batchId) return;
    try {
      await acceptBatch(batchId, userDetails?.userId || 0);

      setBatches((prevBatches) =>
        prevBatches.map((batch) =>
          batch.batchId === batchId ? { ...batch, status: 'ACCEPTED' } : batch,
        ),
      );

      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
    } catch (error) {
      console.error("Erreur lors de l'acceptation du lot :", error);
    }
  };
  const handleReceiveBatch = async (batchId: number) => {
    try {
      await receiveBatch(batchId);
      const updatedBatches = await fetchBatches();
      setBatches(updatedBatches);
    } catch (error) {
      console.error('Erreur lors de la réception du lot :', error);
    }
  };

  const pendingBatches = batches.filter((batch) => batch.status === 'PENDING');

  const acceptedBatchesForSale = batches.filter(
    (batch) =>
      batch.status === 'ACCEPTED' &&
      (stock[batch.batchId]?.availableQuantity ?? 0) > 0 &&
      new Date(batch.deliveryDate ?? '') <= currentDate,
  );

  const acceptedBatchesNotForSale = batches.filter(
    (batch) => batch.status === 'ACCEPTED' && batch.deliveryDate === null,
  );

  const oldBatches = batches.filter(
    (batch) =>
      (batch.status === 'ACCEPTED' &&
        (stock[batch.batchId]?.availableQuantity ?? 0) === 0 &&
        (stock[batch.batchId]?.quantitySold ?? 0) === batch.quantity) ||
      batch.status === 'DELISTED',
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
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Entreprise</TableCell>
            <TableCell>Photo</TableCell>
            <TableCell>Date de proposition</TableCell>
            <TableCell>Nom du produit</TableCell>
            <TableCell>Date disponibilité</TableCell>
            {tabValue === 0 ? (
              <TableCell>Date de livraison</TableCell>
            ) : (
              <TableCell />
            )}
            <TableCell align="right">Prix unitaire</TableCell>
            <TableCell align="right">Quantité</TableCell>
            <TableCell align="right">Statut</TableCell>
            {batchList[0].status === 'PENDING' && (
              <TableCell align="right"></TableCell>
            )}
            <TableCell align="right"></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {batchList.map((batch) => (
            <TableRow key={batch.batchId}>
              <TableCell>{batch.producer.companyName}</TableCell>
              <TableCell>
                <img
                  src={batch.photo?.path}
                  alt={batch.product.name}
                  style={{
                    maxWidth: '50px',
                    maxHeight: '50px',
                  }}
                />
              </TableCell>
              <TableCell>
                {new Date(batch.proposalDate).toLocaleDateString('fr-FR')}
              </TableCell>
              <TableCell>{batch.product.name}</TableCell>
              <TableCell>
                {new Date(batch.availabilityDate).toLocaleDateString('fr-FR')}
              </TableCell>
              {tabValue === 0 ? (
                <TableCell>
                  {batch.deliveryDate
                    ? new Date(batch.deliveryDate).toLocaleDateString('fr-FR')
                    : 'N/A'}
                </TableCell>
              ) : (
                <TableCell />
              )}
              <TableCell align="right">
                {batch.unitPrice} € / {batch.product.unit.symbol}
              </TableCell>
              <TableCell align="right">
                {batch.quantity ?? 'N/A '}{' '}
                {batch.product.unit.label.toLowerCase()}s
              </TableCell>
              <TableCell align="right">
                {translateStatus(batch.status)}
              </TableCell>
              <TableCell align="right">
                {tabValue === 2 && (
                  <Button
                    variant="contained"
                    size="small"
                    sx={{
                      backgroundColor: theme.palette.customColors.green,
                      '&:hover': {
                        backgroundColor: theme.palette.customColors.brown,
                      },
                    }}
                    onClick={() => handleReceiveBatch(batch.batchId)}
                  >
                    Réceptionner
                  </Button>
                )}
              </TableCell>
              {batch.status === 'PENDING' && (
                <TableCell align="right">
                  <Box
                    sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}
                  >
                    <Button
                      variant="contained"
                      size="small"
                      sx={{
                        backgroundColor: theme.palette.customColors.green,
                        '&:hover': {
                          backgroundColor: theme.palette.customColors.brown,
                        },
                        marginRight: 1,
                      }}
                      onClick={() => handleAcceptBatch(batch.batchId)}
                    >
                      Accepter
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      sx={{
                        backgroundColor: theme.palette.customColors.red,
                        '&:hover': {
                          backgroundColor: theme.palette.customColors.brown,
                        },
                        marginLeft: 1,
                      }}
                      onClick={() => handleOpenRejectDialog(batch.batchId)}
                    >
                      Refuser
                    </Button>
                  </Box>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box sx={{ padding: 2 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        Gestion des lots
      </Typography>

      {showSuccessMessage && (
        <Box sx={{ my: 2 }}>
          <Alert severity="success">Le lot a été accepté avec succès!</Alert>
        </Box>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="Tabs for viewing batches by status"
          centered
        >
          <Tab label="Lots en vente" {...a11yProps(0)} />
          <Tab label="Propositions de lots" {...a11yProps(1)} />
          <Tab label="Lots acceptés" {...a11yProps(2)} />
          <Tab label="Lots refusés" {...a11yProps(3)} />
          <Tab label="Historique des lots" {...a11yProps(4)} />
        </Tabs>
      </Box>
      <Box sx={{ padding: 2 }}>
        {tabValue === 0 &&
          (acceptedBatchesForSale.length > 0 ? (
            renderBatchTable(acceptedBatchesForSale)
          ) : (
            <Typography variant="body1">Aucun lot en vente.</Typography>
          ))}
        {tabValue === 1 &&
          (pendingBatches.length > 0 ? (
            renderBatchTable(pendingBatches)
          ) : (
            <Typography variant="body1">
              Aucune proposition de lot trouvée.
            </Typography>
          ))}
        {tabValue === 2 &&
          (acceptedBatchesNotForSale.length > 0 ? (
            renderBatchTable(acceptedBatchesNotForSale)
          ) : (
            <Typography variant="body1">Aucun lot accepté.</Typography>
          ))}
        {tabValue === 3 &&
          (batches.filter((batch) => batch.status === 'DENIED').length > 0 ? (
            renderBatchTable(
              batches.filter((batch) => batch.status === 'DENIED'),
            )
          ) : (
            <Typography variant="body1">Aucun lot refusé.</Typography>
          ))}
        {tabValue === 4 &&
          (oldBatches.length > 0 ? (
            renderBatchTable(oldBatches)
          ) : (
            <Typography variant="body1">Aucun lot épuisé.</Typography>
          ))}
      </Box>
      <Dialog
        open={rejectDialogOpen}
        onClose={() => setRejectDialogOpen(false)}
      >
        <DialogTitle>Motif de refus (facultatif)</DialogTitle>
        <DialogContent sx={{ width: '500px' }}>
          <TextField
            fullWidth={false}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            sx={{ width: '100%' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Annuler</Button>
          <Button onClick={handleRejectBatch} color="error">
            Refuser
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BatchPage;
