import React from 'react';
import { Tooltip, Box } from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

interface AvailabilityDatePickerProps {
  availabilityDate: dayjs.Dayjs;
  minAvailabilityDate: dayjs.Dayjs;
  onDateChange: (newValue: dayjs.Dayjs | null) => void;
}

const AvailabilityDatePicker: React.FC<AvailabilityDatePickerProps> = ({
  availabilityDate,
  minAvailabilityDate,
  onDateChange,
}) => (
  <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
    <Tooltip
      title="Les produits doivent être annoncés au moins 3 jours avant leur date de disponibilité."
      placement="right"
      arrow
    >
      <Box>
        <DatePicker
          disablePast
          label="Date de disponibilité"
          value={availabilityDate}
          onChange={onDateChange}
          minDate={minAvailabilityDate}
          format="DD/MM/YYYY"
          slotProps={{
            textField: {
              sx: {
                height: '40px',
                '& .MuiInputBase-root': {
                  height: '40px',
                },
              },
              inputProps: {
                placeholder: 'DD-MM-YYYY',
              },
            },
          }}
        />
      </Box>
    </Tooltip>
  </LocalizationProvider>
);

export default AvailabilityDatePicker;
