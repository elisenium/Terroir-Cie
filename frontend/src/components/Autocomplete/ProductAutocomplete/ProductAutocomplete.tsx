import React from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { Product } from '../../../types';
import { normalizeSearchV2 } from '../../../utils/utils';

interface ProductAutocompleteProps {
  products: Product[];
  productName: string;
  onProductNameChange: (value: string) => void;
  onProductSelection: (selectedProduct: string | null) => void;
  onProductBlur: () => void;
  fetchProducts: () => void;
}

const ProductAutocomplete: React.FC<ProductAutocompleteProps> = ({
  products,
  productName,
  onProductNameChange,
  onProductSelection,
  onProductBlur,
  fetchProducts,
}) => (
  <Autocomplete
    freeSolo
    options={products.map((product) => product.name)}
    noOptionsText="Aucun produit trouvé"
    loadingText="Chargement..."
    filterOptions={(options, state) => {
      const input = normalizeSearchV2(state.inputValue);
      return options.filter((option) =>
        normalizeSearchV2(option).includes(input),
      );
    }}
    onOpen={fetchProducts}
    value={productName}
    onInputChange={(_, newValue) => onProductNameChange(newValue)}
    onChange={(_, selectedProduct) => onProductSelection(selectedProduct)}
    renderInput={(params) => (
      <TextField
        {...params}
        fullWidth
        id="productName"
        name="productName"
        label="Nom du produit*"
        variant="outlined"
        size="small"
        onBlur={onProductBlur}
      />
    )}
  />
);

export default ProductAutocomplete;
