import { useContext, useState } from 'react';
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
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import { frFR } from '@mui/x-date-pickers/locales';
import { ReservationContext } from '../../../contexts/ReservationContext';
import { VolunteerContext } from '../../../contexts/VolunteerContext';
import { translateStatus } from '../../../utils/utils';
import { UserContext } from '../../../contexts/UserContext';
import Loader from '../../common/Loader';
import React from 'react';
import theme from '../../../themes';
import { ReservationLine } from '../../../types';

dayjs.locale('fr');

const ReservationListPage = () => {
  const {
    reservations,
    loading,
    error,
    updateStatus,
    loadAllReservations,
    loadReservationDetails,
  } = useContext(ReservationContext);
  const { token } = useContext(VolunteerContext);
  const { authenticatedUser } = useContext(UserContext);

  const [sortStatus, setSortStatus] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [clientSearch, setClientSearch] = useState<string>('');
  const [selectedReservations, setSelectedReservations] = useState<number[]>(
    [],
  );
  const [reservationLines, setReservationLines] = useState<{
    [reservationNum: number]: ReservationLine[];
  }>({});

  const handleStatusChange = async (
    reservationNum: number,
    newStatus: 'RETRIEVED' | 'ABANDONED',
  ) => {
    try {
      const tokenToUse = token || authenticatedUser?.token;
      if (!tokenToUse) {
        throw new Error('Utilisateur non authentifié.');
      }
      await updateStatus(reservationNum, newStatus, tokenToUse);
      await loadAllReservations();
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut :', err);
    }
  };
  const handleShowDetails = async (reservationNum: number) => {
    if (selectedReservations.includes(reservationNum)) {
      setSelectedReservations((prev) =>
        prev.filter((id) => id !== reservationNum),
      );
      return;
    }
    try {
      const details = await loadReservationDetails(reservationNum);
      if (details) {
        setReservationLines((prev) => ({
          ...prev,
          [reservationNum]: details,
        }));
      }
      setSelectedReservations((prev) => [...prev, reservationNum]);
    } catch (error) {
      console.error('Erreur lors de la récupération des détails :', error);
    }
  };

  const filteredReservations = reservations
    ?.filter((reservation) => {
      if (sortStatus !== 'all' && reservation.status !== sortStatus) {
        return false;
      }
      if (
        selectedDate &&
        dayjs(reservation.retrievalDate).format('YYYY-MM-DD') !==
          selectedDate.format('YYYY-MM-DD')
      ) {
        return false;
      }
      if (
        clientSearch &&
        !`${reservation.customer.firstName} ${reservation.customer.lastName}`
          .toLowerCase()
          .includes(clientSearch.toLowerCase())
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const statusOrder = [
        'TO_RETRIEVE',
        'RETRIEVED',
        'ABANDONED',
        'CANCELLED',
      ];
      const statusComparison =
        statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status);
      if (statusComparison !== 0) return statusComparison;

      return (
        new Date(a.retrievalDate).getTime() -
        new Date(b.retrievalDate).getTime()
      );
    });

  if (loading) {
    return <Loader text="Chargement des réservations..." />;
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: '75vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ padding: 4 }}>
      <Typography variant="h4" component="h4" gutterBottom>
        Liste des réservations
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, marginBottom: 3 }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="status-filter-label">Statut</InputLabel>
          <Select
            labelId="status-filter-label"
            value={sortStatus}
            onChange={(e) => setSortStatus(e.target.value)}
            label="Statut"
          >
            <MenuItem value="all">Tous</MenuItem>
            <MenuItem value="TO_RETRIEVE">À récupérer</MenuItem>
            <MenuItem value="RETRIEVED">Récupérée</MenuItem>
            <MenuItem value="ABANDONED">Abandonnée</MenuItem>
            <MenuItem value="CANCELLED">Annulée</MenuItem>
          </Select>
        </FormControl>

        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          localeText={
            frFR.components.MuiLocalizationProvider.defaultProps.localeText
          }
        >
          <DatePicker
            label="Date de récupération"
            value={null}
            onChange={(newValue) => setSelectedDate(newValue)}
            shouldDisableDate={(date) => {
              const day = date.day();
              return day !== 2 && day !== 4;
            }}
            format="DD/MM/YYYY"
          />
        </LocalizationProvider>
        <TextField
          label="Rechercher un client"
          variant="outlined"
          value={clientSearch}
          onChange={(e) => setClientSearch(e.target.value)}
        />
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Numéro de réservation</TableCell>
              <TableCell>Nom du client</TableCell>
              <TableCell>Date de retrait</TableCell>
              <TableCell>Statut de la réservation</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredReservations?.map((reservation) => (
              <React.Fragment key={reservation.reservationNum}>
                <TableRow>
                  <TableCell>{reservation.reservationNum}</TableCell>
                  <TableCell>{`${reservation.customer.firstName} ${reservation.customer.lastName}`}</TableCell>
                  <TableCell>
                    {new Date(reservation.retrievalDate).toLocaleDateString(
                      'fr-FR',
                    )}
                  </TableCell>
                  <TableCell>{translateStatus(reservation.status)}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      sx={{
                        mr: 1,
                        backgroundColor:
                          theme.palette.customColors?.green ||
                          theme.palette.success.main,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: theme.palette.customColors?.green
                            ? theme.palette.customColors.green
                            : theme.palette.success.dark,
                        },
                      }}
                      onClick={() =>
                        handleShowDetails(reservation.reservationNum)
                      }
                    >
                      {selectedReservations.includes(reservation.reservationNum)
                        ? 'Masquer'
                        : 'Détails'}
                    </Button>
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      onClick={() =>
                        handleStatusChange(
                          reservation.reservationNum,
                          'RETRIEVED',
                        )
                      }
                      disabled={reservation.status !== 'TO_RETRIEVE'}
                      sx={{
                        mr: 1,
                        backgroundColor:
                          theme.palette.customColors?.green ||
                          theme.palette.success.main,
                        color: 'white',
                        '&:hover': {
                          backgroundColor: theme.palette.customColors?.green
                            ? theme.palette.customColors.green
                            : theme.palette.success.dark,
                        },
                      }}
                    >
                      Récupérée
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      onClick={() =>
                        handleStatusChange(
                          reservation.reservationNum,
                          'ABANDONED',
                        )
                      }
                      disabled={reservation.status !== 'TO_RETRIEVE'}
                    >
                      Abandonnée
                    </Button>
                  </TableCell>
                </TableRow>

                {selectedReservations.includes(reservation.reservationNum) && (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Paper sx={{ padding: 1, backgroundColor: '#f9f9f9' }}>
                        {reservationLines[reservation.reservationNum]
                          ?.length ? (
                          <Table sx={{ tableLayout: 'fixed', width: '100%' }}>
                            <TableBody>
                              {reservationLines[reservation.reservationNum].map(
                                (line, index) => (
                                  <TableRow key={index}>
                                    <TableCell
                                      sx={{
                                        width: '500px',
                                        textAlign: 'center',
                                        verticalAlign: 'middle',
                                      }}
                                    >
                                      <img
                                        src={line.batch.photo.path}
                                        alt={line.batch.product.name}
                                        style={{
                                          width: '80px',
                                          height: '80px',
                                          objectFit: 'contain',
                                        }}
                                      />
                                    </TableCell>
                                    <TableCell>
                                      <Typography
                                        variant="subtitle1"
                                        fontWeight="bold"
                                      >
                                        <strong>
                                          {line.batch.product.name}
                                        </strong>
                                      </Typography>
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {line.batch.unitPrice} € /{' '}
                                        {line.batch.product.unit.symbol} |
                                        Quantité : {line.quantity}
                                      </Typography>
                                    </TableCell>
                                  </TableRow>
                                ),
                              )}
                            </TableBody>
                          </Table>
                        ) : (
                          <Typography>
                            Aucune ligne de réservation trouvée.
                          </Typography>
                        )}
                      </Paper>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ReservationListPage;
