import { useContext, useState } from 'react';
import { UserContext } from '../../../contexts/UserContext';
import { ReservationContext } from '../../../contexts/ReservationContext.tsx';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Button,
  TableHead,
  Alert,
} from '@mui/material';
import { translateStatus } from '../../../utils/utils.ts';
import React from 'react';
import { Reservation, ReservationLine } from '../../../types.ts';

const ViewReservation = () => {
  const { authenticatedUser } = useContext(UserContext);
  const [selectedReservations, setSelectedReservations] = useState<number[]>(
    [],
  );
  const {
    reservations,
    loading,
    error,
    refreshReservations,
    updateStatus,
    loadReservationDetails,
  } = useContext(ReservationContext);
  const [reservationLines, setReservationLines] = useState<{
    [reservationNum: number]: ReservationLine[];
  }>({});
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const handleCancelReservation = async (reservationNum: number) => {
    const token = authenticatedUser?.token;
    if (!token) {
      throw new Error('Utilisateur non authentifié.');
    }

    updateStatus(reservationNum, 'CANCELLED', token);
    refreshReservations();
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
  };

  const sortedReservations = reservations?.slice().sort((a, b) => {
    const dateA = new Date(a.retrievalDate).getTime();
    const dateB = new Date(b.retrievalDate).getTime();
    return dateB - dateA;
  });

  const calculateTotalPrice = (reservation: Reservation): number => {
    if (reservation.lines && reservation.lines.length > 0) {
      const total = reservation.lines.reduce(
        (total, line) => total + line.batch.unitPrice * line.quantity,
        0,
      );
      return parseFloat(total.toFixed(2));
    }
    return 0;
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

  return (
    <Box sx={{ padding: 2 }}>
      <Typography variant="h4" align="center" sx={{ marginBottom: 2 }}>
        Mes réservations
      </Typography>
      <Typography variant="body1" align="center">
        Vous pouvez consulter vos réservations ci-dessous. Vous pouvez également
        annuler une réservation si elle n'a pas encore été récupérée.
      </Typography>

      <TableContainer component={Paper} sx={{ marginTop: 4, padding: 2 }}>
        {showSuccessMessage && (
          <Alert sx={{ marginBottom: 2 }} severity="success">
            Réservation annulée avec succès.
          </Alert>
        )}
        {loading && <Typography>Chargement des réservations...</Typography>}
        {error && <Typography color="error">{error}</Typography>}
        {reservations?.length ? (
          <Table
            id="reservations-table"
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
                <TableCell>Numéro de réservation</TableCell>
                <TableCell>Réservation effectuée le</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Date de retrait</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell> </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedReservations?.map((reservation) => (
                <React.Fragment key={reservation.reservationNum}>
                  <TableRow>
                    <TableCell>{reservation.reservationNum}</TableCell>
                    <TableCell>
                      {new Date(reservation.reservationDate).toLocaleDateString(
                        'fr-FR',
                      )}
                    </TableCell>
                    <TableCell>{`${calculateTotalPrice(reservation)} €`}</TableCell>
                    <TableCell>
                      {new Date(reservation.retrievalDate).toLocaleDateString(
                        'fr-FR',
                      )}
                    </TableCell>
                    <TableCell>{translateStatus(reservation.status)}</TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() =>
                          handleShowDetails(reservation.reservationNum)
                        }
                      >
                        {selectedReservations.includes(
                          reservation.reservationNum,
                        )
                          ? 'Masquer'
                          : 'Détails'}
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        sx={{ marginLeft: 1 }}
                        onClick={() =>
                          handleCancelReservation(reservation.reservationNum)
                        }
                        disabled={
                          reservation.status === 'CANCELLED' ||
                          reservation.status === 'RETRIEVED' ||
                          reservation.status === 'ABANDONED'
                        }
                      >
                        Annuler
                      </Button>
                    </TableCell>
                  </TableRow>
                  {selectedReservations.includes(
                    reservation.reservationNum,
                  ) && (
                    <TableRow>
                      <TableCell colSpan={6}>
                        <Paper sx={{ padding: 1, backgroundColor: '#f9f9f9' }}>
                          {reservationLines[reservation.reservationNum]
                            ?.length ? (
                            <Table sx={{ tableLayout: 'fixed', width: '100%' }}>
                              <TableBody>
                                {reservationLines[
                                  reservation.reservationNum
                                ].map((line, index) => (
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
                                ))}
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
        ) : (
          <Typography>Aucune réservation trouvée.</Typography>
        )}
      </TableContainer>
    </Box>
  );
};

export default ViewReservation;
