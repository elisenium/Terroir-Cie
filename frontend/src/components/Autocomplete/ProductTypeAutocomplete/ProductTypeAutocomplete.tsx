import React from 'react';
import { Autocomplete, TextField, Popper, PopperProps } from '@mui/material';
import { ProductType } from '../../../types';

interface ProductTypeAutocompleteProps {
  productTypes: ProductType[];
  productType: ProductType | null;
  onProductTypeChange: (newValue: ProductType | null) => void;
  fetchProductTypes: () => void;
  disabled: boolean;
}

const CustomPopper = (props: PopperProps) => (
  <Popper
    {...props}
    placement="bottom-start"
    modifiers={[
      {
        name: 'flip',
        enabled: false,
      },
      {
        name: 'preventOverflow',
        enabled: false,
      },
    ]}
  />
);

const ProductTypeAutocomplete: React.FC<ProductTypeAutocompleteProps> = ({
  productTypes,
  productType,
  onProductTypeChange,
  fetchProductTypes,
  disabled,
}) => (
  <Autocomplete
    disablePortal
    size="small"
    options={productTypes}
    noOptionsText="Aucun type de produit trouvÃ©"
    loadingText="Chargement..."
    onOpen={fetchProductTypes}
    getOptionLabel={(option) => option.label}
    value={productType}
    onChange={(_, newValue) => onProductTypeChange(newValue)}
    renderInput={(params) => <TextField {...params} label="Type du produit*" />}
    disabled={disabled}
    ListboxProps={{
      style: {
        maxHeight: 40 * 5,
        overflowY: 'auto',
      },
    }}
    PopperComponent={CustomPopper}
  />
);

export default ProductTypeAutocomplete;
