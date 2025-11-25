import { useContext, useState, useEffect } from 'react';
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
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Checkbox,
  FormControlLabel,
  TextField,
} from '@mui/material';
import { RemoveShoppingCart, Remove } from '@mui/icons-material';
import { BatchContext } from '../../../contexts/BatchContext';
import { StockContext } from '../../../contexts/StockContext';

const StockListPage = () => {
  const { batches, delistBatchByBatchId, fetchBatchData } =
    useContext(BatchContext);
  const { stocks, updateStockQuantityByBatch } = useContext(StockContext);

  const [selectedProducer, setSelectedProducer] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [showZeroQuantity, setShowZeroQuantity] = useState<boolean>(false);
  const [showDelisted, setShowDelisted] = useState<boolean>(false);
  const [removedBatches, setRemovedBatches] = useState<number[]>([]);
  const [quantitiesToRemove, setQuantitiesToRemove] = useState<
    Record<number, number>
  >({});
  useEffect(() => {
    if (!batches || batches.length === 0) {
      fetchBatchData();
    }
  }, [batches, fetchBatchData]);

  const handleProducerChange = (event: SelectChangeEvent<string>) => {
    setSelectedProducer(event.target.value);
  };

  const handleProductChange = (event: SelectChangeEvent<string>) => {
    setSelectedProduct(event.target.value);
  };

  const handleShowZeroQuantityChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setShowZeroQuantity(event.target.checked);
  };

  const handleShowDelistedChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setShowDelisted(event.target.checked);
    fetchBatchData();
  };

  const filteredBatchesWithStock = batches.filter((batch) => {
    const stock = stocks.find((s) => s.batch.batchId === batch.batchId);

    if (!stock) return false;

    if (selectedProducer && batch.producer.companyName !== selectedProducer) {
      return false;
    }

    if (selectedProduct && batch.product.name !== selectedProduct) {
      return false;
    }

    if (!showZeroQuantity && stock.availableQuantity === 0) {
      return false;
    }

    if (showDelisted) {
      return batch.status === 'DELISTED';
    }

    if (batch.status === 'DELISTED') {
      return false;
    }

    return true;
  });

  const handleQuantityToRemoveChange = (batchId: number, quantity: number) => {
    const stock = stocks.find((s) => s.batch.batchId === batchId);

    if (stock && quantity > 0) {
      updateStockQuantityByBatch(stock.stockId, quantity);
      setQuantitiesToRemove((prev) => ({
        ...prev,
        [batchId]: 0,
      }));
    }
  };

  const handleRemoveFromSale = (batchId: number) => {
    delistBatchByBatchId(batchId);
    setRemovedBatches((prev) => [...prev, batchId]);
  };

  return (
    <Box sx={{ padding: 4 }}>
      <Typography variant="h4" component="h4" gutterBottom align="center">
        Gestion de stocks
      </Typography>

      <FormControl fullWidth sx={{ marginBottom: 3 }}>
        <InputLabel id="producer-select-label">Entreprise</InputLabel>
        <Select
          labelId="producer-select-label"
          value={selectedProducer}
          onChange={handleProducerChange}
          label="Producteur"
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 200,
                overflowY: 'auto',
              },
            },
          }}
        >
          <MenuItem value="">Tous les producteurs</MenuItem>
          {[...new Set(batches.map((batch) => batch.producer.companyName))]
            .sort((a, b) => a.localeCompare(b))
            .map((producer) => (
              <MenuItem key={producer} value={producer}>
                {producer}
              </MenuItem>
            ))}
        </Select>
      </FormControl>

      <FormControl fullWidth sx={{ marginBottom: 3 }}>
        <InputLabel id="product-select-label">Produit</InputLabel>
        <Select
          labelId="product-select-label"
          value={selectedProduct}
          onChange={handleProductChange}
          label="Produit"
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 200,
                overflowY: 'auto',
              },
            },
          }}
        >
          <MenuItem value="">Tous les produits</MenuItem>
          {[
            ...new Set(
              batches
                .filter((batch) =>
                  stocks.some((s) => s.batch.batchId === batch.batchId),
                )
                .map((batch) => batch.product.name),
            ),
          ]
            .sort((a, b) => a.localeCompare(b))
            .map((product) => (
              <MenuItem key={product} value={product}>
                {product}
              </MenuItem>
            ))}
        </Select>
      </FormControl>

      <FormControlLabel
        control={
          <Checkbox
            checked={showZeroQuantity}
            onChange={handleShowZeroQuantityChange}
          />
        }
        label="Afficher les lots en rupture de stock"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={showDelisted}
            onChange={handleShowDelistedChange}
          />
        }
        label="Afficher les lots retirés de la vente"
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Producteur</TableCell>
              <TableCell>Date de proposition</TableCell>
              <TableCell>Nom du produit</TableCell>
              <TableCell>Date de disponibilité</TableCell>
              <TableCell>Date de livraison</TableCell>
              <TableCell>Quantité disponible</TableCell>
              <TableCell>Prix par unité</TableCell>
              <TableCell>Quantité à retirer</TableCell>
              <TableCell>Retirer le lot</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredBatchesWithStock.map((batch) => {
              const stock = stocks.find(
                (s) => s.batch.batchId === batch.batchId,
              );

              return (
                <TableRow key={batch.batchId}>
                  <TableCell>{batch.producer.companyName}</TableCell>
                  <TableCell>
                    {new Date(batch.proposalDate).toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell>{batch.product.name}</TableCell>
                  <TableCell>
                    {new Date(batch.availabilityDate).toLocaleDateString(
                      'fr-FR',
                    )}
                  </TableCell>
                  <TableCell>
                    {batch.deliveryDate
                      ? new Date(batch.deliveryDate).toLocaleDateString('fr-FR')
                      : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {stock ? stock.availableQuantity : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {batch.unitPrice} € / {batch.product.unit.symbol}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TextField
                        size="small"
                        type="number"
                        value={quantitiesToRemove[batch.batchId] || ''}
                        onChange={(e) => {
                          const value = parseInt(e.target.value, 10) || 0;
                          setQuantitiesToRemove((prev) => ({
                            ...prev,
                            [batch.batchId]: value,
                          }));
                        }}
                        inputProps={{
                          min: 0,
                          max: stock ? stock.availableQuantity : 0,
                          style: { textAlign: 'center' },
                        }}
                        sx={{ width: '80px' }}
                      />
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() =>
                          handleQuantityToRemoveChange(
                            batch.batchId,
                            quantitiesToRemove[batch.batchId] || 0,
                          )
                        }
                        disabled={
                          !quantitiesToRemove[batch.batchId] ||
                          quantitiesToRemove[batch.batchId] <= 0 ||
                          quantitiesToRemove[batch.batchId] >
                            (stock?.availableQuantity || 0)
                        }
                      >
                        <Remove fontSize="small" />
                      </Button>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      onClick={() => handleRemoveFromSale(batch.batchId)}
                      disabled={
                        removedBatches.includes(batch.batchId) ||
                        batch.status === 'DELISTED'
                      }
                    >
                      <RemoveShoppingCart />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default StockListPage;
