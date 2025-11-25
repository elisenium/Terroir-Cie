import React from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { Unit } from '../../../types';

interface UnitAutocompleteProps {
  units: Unit[];
  unit: Unit | null;
  onUnitChange: (newValue: Unit | null) => void;
  fetchUnits: () => void;
  setAddNewUnit: (value: boolean) => void;
  setUnitName: (value: string) => void;
  setUnitSymbol: (value: string) => void;
  disabled: boolean;
}

const UnitAutocomplete: React.FC<UnitAutocompleteProps> = ({
  units,
  unit,
  onUnitChange,
  fetchUnits,
  setAddNewUnit,
  setUnitName,
  setUnitSymbol,
  disabled,
}) => (
  <Autocomplete
    disablePortal
    size="small"
    options={units}
    noOptionsText="Aucune unité trouvée"
    onOpen={fetchUnits}
    getOptionLabel={(option) => option.label}
    value={unit}
    onChange={(_, newValue) => {
      if (newValue && (newValue as Unit).unitId === -1) {
        setAddNewUnit(true);
        setUnitName('');
        setUnitSymbol('');
      } else {
        onUnitChange(newValue as Unit | null);
      }
    }}
    filterOptions={(options, params) => {
      const { inputValue } = params;
      const filtered = options.filter((option) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase()),
      );

      const isExisting = options.some(
        (option) => inputValue.toLowerCase() === option.label.toLowerCase(),
      );

      if (inputValue !== '' && !isExisting) {
        filtered.push({
          unitId: -1,
          label: `Ajouter "${inputValue}"`,
          symbol: '',
        });
      }

      return filtered;
    }}
    renderInput={(params) => <TextField {...params} label="Unité de vente*" />}
    renderOption={(props, option) => (
      <li
        {...props}
        style={{
          fontWeight: option.unitId === -1 ? 'bold' : 'normal',
        }}
      >
        {option.label}
      </li>
    )}
    disabled={disabled}
  />
);

export default UnitAutocomplete;
