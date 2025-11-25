import React from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { Batch } from '../../../types';

interface BatchAutocompleteProps {
  batches: Batch[];
  batchInput: string;
  onBatchInputChange: (value: string) => void;
  onBatchSelection: (selectedBatch: Batch | null) => void;
  onBlur?: () => void;
  onOpen?: () => void;
}

const BatchAutocomplete: React.FC<BatchAutocompleteProps> = ({
  batches,
  batchInput,
  onBatchInputChange,
  onBatchSelection,
  onBlur,
  onOpen,
}) => {
  return (
    <Autocomplete
      options={batches}
      getOptionLabel={(batch) =>
        `${batch.product.name} – ${batch.unitPrice}€ / ${batch.product.unit.symbol}`
      }
      inputValue={batchInput}
      value={null}
      onInputChange={(_, newValue) => onBatchInputChange(newValue)}
      onChange={(_, selectedBatch) => onBatchSelection(selectedBatch)}
      onBlur={onBlur}
      onOpen={onOpen}
      noOptionsText="Aucun lot disponible"
      loadingText="Chargement..."
      filterOptions={(options) => options}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Rechercher un produit"
          variant="outlined"
          size="small"
          fullWidth
        />
      )}
    />
  );
};

export default BatchAutocomplete;
