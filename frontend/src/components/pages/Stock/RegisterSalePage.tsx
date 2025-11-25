import {
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Button,
  Paper,
  Box,
  Typography,
  TableContainer,
  Alert,
} from '@mui/material';
import { useState, useContext } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import { BatchContext } from '../../../contexts/BatchContext';
import { StockContext } from '../../../contexts/StockContext';
import { OpenSaleContext } from '../../../contexts/OpenSaleContext';
import { Batch } from '../../../types';
import BatchAutocomplete from '../../Autocomplete/BatchAutocomplete/BatchAutocomplete';
import { normalizeSearch } from '../../../utils/utils';

const RegisterSalePage = () => {
  const { stocks } = useContext(StockContext);
  const {
    sales,
    addSale,
    updateQuantity,
    removeSale,
    confirmSales,
    batches,
    fetchBatchesOrderedByProductName,
  } = useContext(OpenSaleContext);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [batchName, setBatchName] = useState('');
  const { fetchProducts } = useContext(BatchContext);

  const handleBatchNameChange = (value: string) => {
    setBatchName(value);
  };

  const filteredBatches = batches.filter((batch) => {
    const stock = stocks.find((s) => s.batch.batchId === batch.batchId);
    const availableQuantity = stock?.availableQuantity ?? 0;

    return (
      normalizeSearch(batch.product.name).includes(
        normalizeSearch(batchName),
      ) &&
      batch.deliveryDate &&
      availableQuantity > 0
    );
  });

  const handleSelectBatch = (batch: Batch | null) => {
    if (!batch) return;
    addSale(batch, 1);
    setBatchName('');
  };

  const getAvailableQuantity = (batchId: number): number => {
    const stock = stocks.find((s) => s.batch.batchId === batchId);
    return stock?.availableQuantity ?? 0;
  };

  const hasErrors = sales.some(({ batch, quantity }) => {
    const available = getAvailableQuantity(batch.batchId);
    return quantity > available || quantity <= 0;
  });

  const handleSubmit = async () => {
    try {
      await confirmSales();
      setSuccessMessage('Vente libre enregistrée avec succès.');
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      console.error(
        'Erreur lors de l’enregistrement de la vente libre :',
        error,
      );
      setErrorMessage(
        'Une erreur est survenue lors de l’enregistrement de la vente libre.',
      );
    }
  };

  return (
    <Box textAlign={'center'} p={4}>
      <Typography variant="h4" gutterBottom>
        Enregistrer une vente libre
      </Typography>

      {successMessage && (
        <Alert
          severity="success"
          onClose={() => setSuccessMessage('')}
          sx={{ marginBottom: 2 }}
        >
          {successMessage}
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

      <BatchAutocomplete
        batches={filteredBatches}
        batchInput={batchName}
        onBatchInputChange={handleBatchNameChange}
        onBatchSelection={handleSelectBatch}
        onOpen={() => {
          fetchProducts();
          fetchBatchesOrderedByProductName();
        }}
        onBlur={() => {}}
      />

      <TableContainer component={Paper} sx={{ marginTop: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom du produit</TableCell>
              <TableCell>Prix unitaire</TableCell>
              <TableCell>Quantité disponible</TableCell>
              <TableCell>Quantité vendue</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sales.map(({ batch, quantity }) => {
              const available = getAvailableQuantity(batch.batchId);
              const isInvalid = quantity > available || quantity <= 0;

              return (
                <TableRow key={batch.batchId} sx={{ '& td': { py: 1 } }}>
                  <TableCell>{batch.product.name}</TableCell>
                  <TableCell>
                    {batch.unitPrice}€ / {batch.product.unit.symbol}
                  </TableCell>
                  <TableCell>{available}</TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      type="number"
                      value={quantity === 0 ? '' : quantity}
                      error={isInvalid}
                      onChange={(e) => {
                        const value = e.target.value;

                        if (value === '' || /^[1-9]\d*$/.test(value)) {
                          const saledQuantity =
                            value === '' ? 0 : parseInt(value, 10);
                          updateQuantity(batch.batchId, saledQuantity);
                        }
                      }}
                      onInput={(e) => {
                        const input = e.target as HTMLInputElement;
                        input.value = input.value.replace(/[^0-9]/g, '');
                      }}
                      inputProps={{ min: 1 }}
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => removeSale(batch.batchId)}
                      aria-label={`Supprimer la vente pour ${batch.product.name}`}
                    >
                      <DeleteIcon color="error" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {sales.length > 0 && (
        <Box mt={3}>
          <Button
            variant="contained"
            color="success"
            onClick={handleSubmit}
            disabled={hasErrors}
          >
            Confirmer la vente libre
          </Button>
          <Box minHeight={48}>
            {sales.some(({ quantity }) => quantity <= 0) && (
              <Typography color="error">
                Veuillez indiquer une quantité valide.
              </Typography>
            )}
            {sales.some(
              ({ batch, quantity }) =>
                quantity > getAvailableQuantity(batch.batchId),
            ) && (
              <Typography color="error">
                Une ou plusieurs quantités dépassent la quantité disponible.
              </Typography>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default RegisterSalePage;
