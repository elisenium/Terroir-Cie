import {
  Typography,
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Alert,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../../contexts/CartContext';
import DeleteIcon from '@mui/icons-material/Delete';
import * as React from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import {
  addReservation,
  addReservationLine,
} from '../../../services/reservationService';
import { ReservationContext } from '../../../contexts/ReservationContext';
import { UserContext } from '../../../contexts/UserContext';
import { useContext } from 'react';
import { UserContextType } from '../../../types';

dayjs.locale('fr');
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault('Europe/Brussels');

const OrderPage = () => {
  const { refreshReservations } = useContext(ReservationContext);
  const navigate = useNavigate();
  const { userDetails }: UserContextType = useContext(UserContext);
  const {
    cart,
    setCart,
    updateQuantity,
    removeFromCart,
    isMaxQuantityReached,
  } = useContext(CartContext);
  const [errorMessage, setErrorMessage] = React.useState('');
  const [successMessage, setSuccessMessage] = React.useState('');
  const [warningMessage, setWarningMessage] = React.useState('');

  const totalPrice = parseFloat(
    cart
      .reduce((total, item) => total + item.quantity * item.batch.unitPrice, 0)
      .toFixed(2),
  );

  const handleRedirect = () => {
    navigate('/');
  };

  const getNextAvailableDate = () => {
    let nextDate = dayjs().add(1, 'day'); // To start from tomorrow
    while ([0, 1, 3, 5, 6].includes(nextDate.day())) {
      nextDate = nextDate.add(1, 'day'); // Goes to the next day if it's on a closed day
    }
    return nextDate;
  };

  const minRetrievalDate = getNextAvailableDate();
  const [retrievalDateTime, setRetrievalDateTime] =
    React.useState(minRetrievalDate);

  const handleRetrievalDateChange = (newValue: dayjs.Dayjs | null) => {
    if (!newValue || !newValue.isValid()) {
      // Handle invalid date
      setRetrievalDateTime(minRetrievalDate); // Reset to the minimal retrieval date
    } else if (newValue.isBefore(minRetrievalDate, 'day')) {
      // Handle dates before the minimal retrieval date
      setRetrievalDateTime(minRetrievalDate);
    } else if (![2, 4].includes(newValue.day())) {
      // Handle invalid days (not Tuesday or Thursday)
      setRetrievalDateTime(minRetrievalDate);
    } else {
      // Handle valid date
      setRetrievalDateTime(newValue);
      setErrorMessage(''); // Clear the error message
    }
  };

  const handleFinalizeReservation = async () => {
    try {
      if (cart.length === 0) {
        setWarningMessage('Votre panier est vide.');
        return;
      }

      if (!userDetails || !userDetails?.userId) {
        console.log('User Details:', userDetails);
        console.log('User id:', userDetails?.userId);

        throw new Error('Utilisateur non authentifié.');
      }

      const customerId = userDetails.userId;
      if (!retrievalDateTime) {
        throw new Error(
          'Veuillez sélectionner une date et une heure de récupération.',
        );
      }
      const retrievalDate = retrievalDateTime
        .tz('Europe/Brussels', true)
        .format('YYYY-MM-DDTHH:mm:ss');

      console.log('Envoi de la réservation :', { customerId, retrievalDate });
      const reservation = await addReservation(customerId, retrievalDate);
      console.log('Réservation créée :', reservation);

      for (const item of cart) {
        console.log('Ajout de la ligne de réservation :', {
          batchId: item.batch.batchId,
          reservationNum: reservation.reservationNum,
          quantity: item.quantity,
        });
        await addReservationLine(
          item.batch.batchId,
          reservation.reservationNum,
          item.quantity,
        );
      }

      setSuccessMessage('Réservation finalisée avec succès !');
      await refreshReservations();
      console.log('Réservation créée :', reservation);

      setTimeout(() => {
        navigate('/');
        setCart([]);
      }, 1000);
    } catch (error) {
      console.error('Erreur lors de la réservation :', error);
      setErrorMessage('Une erreur est survenue lors de la réservation.');
      navigate('/cart');
    }
  };

  return (
    <Box sx={{ padding: 4 }}>
      <Button
        variant="contained"
        sx={{
          backgroundColor: '#3e2723',
          width: 'auto',
        }}
        onClick={handleRedirect}
      >
        <ArrowBackIcon sx={{ marginRight: 1 }} />
        Continuer ma réservation
      </Button>
      <Box sx={{ padding: 4 }}>
        <Typography variant="h4" sx={{ marginBottom: 3, textAlign: 'center' }}>
          Ma réservation
        </Typography>
        {/* Alerts */}
        {successMessage && (
          <Alert
            severity="success"
            onClose={() => setSuccessMessage('')}
            sx={{ marginBottom: 2 }}
          >
            {successMessage}
          </Alert>
        )}
        {warningMessage && (
          <Alert
            severity="warning"
            onClose={() => setWarningMessage('')}
            sx={{ marginBottom: 2 }}
          >
            {warningMessage}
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
        {cart.length === 0 ? (
          <Typography
            variant="h6"
            sx={{ textAlign: 'center', marginTop: 3, color: 'gray' }}
          >
            Panier vide
          </Typography>
        ) : (
          <>
            <Box
              sx={{
                margin: 'auto',
                marginTop: 1,
                marginBottom: 1,
                padding: 3,
                backgroundColor: 'white',
                borderRadius: 4,
                boxShadow: 2,
                width: '60%',
                height: 'fit-content',
              }}
            >
              <List
                sx={{
                  marginBottom: 2,
                  padding: 3,
                  borderRadius: 4,
                  position: 'relative',
                }}
              >
                {cart.map((item) => (
                  <ListItem key={item.batch.batchId} sx={{ paddingBottom: 4 }}>
                    <ListItemText
                      primary={item.batch.product.name}
                      secondary={`${item.batch.unitPrice.toFixed(2).replace('.', ',')} € / ${item.batch.product.unit.symbol}`}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() =>
                          updateQuantity(item.batch.batchId, item.quantity - 1)
                        }
                      >
                        <RemoveIcon />
                      </Button>
                      <Typography>{item.quantity}</Typography>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() =>
                          updateQuantity(item.batch.batchId, item.quantity + 1)
                        }
                        disabled={isMaxQuantityReached(item.batch.batchId)}
                        aria-label="increase-button-1"
                      >
                        <AddIcon />
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        onClick={() => removeFromCart(item.batch.batchId)}
                      >
                        <DeleteIcon />
                      </Button>
                    </Box>
                  </ListItem>
                ))}
                <Typography
                  variant="h6"
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    marginTop: 2,
                    marginRight: 2,
                    padding: 1,
                  }}
                >
                  Total : {totalPrice.toFixed(2).replace('.', ',')} €
                </Typography>
              </List>
              <Divider sx={{ marginY: 2 }} />
              <Box
                sx={{
                  marginTop: 1,
                  marginBottom: 1,
                  padding: 3,
                }}
              >
                <Typography sx={{ textAlign: 'center', marginTop: 2 }}>
                  Choisissez la date à laquelle vous souhaitez récupérer votre
                  réservation en magasin
                </Typography>
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="fr"
                >
                  <Tooltip
                    title="Nous sommes ouverts tous les mardis de 16h à 20h ainsi que les jeudis de 18h à 21h."
                    placement="bottom"
                    arrow
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginTop: 2,
                      }}
                    >
                      <DatePicker
                        disablePast
                        label="Date de retrait"
                        value={retrievalDateTime}
                        onChange={handleRetrievalDateChange}
                        minDate={minRetrievalDate}
                        shouldDisableDate={(date) => {
                          const day = date.day();
                          return [0, 1, 3, 5, 6].includes(day);
                        }}
                        format="DD/MM/YYYY"
                        slotProps={{
                          textField: {
                            inputProps: {
                              placeholder: 'DD/MM/YYYY',
                            },
                          },
                        }}
                      />
                    </Box>
                  </Tooltip>
                </LocalizationProvider>
              </Box>
            </Box>
            <Box
              sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}
            >
              <Button
                variant="contained"
                sx={{
                  backgroundColor: '#3e2723',
                  width: 'auto',
                }}
                onClick={handleFinalizeReservation}
              >
                Finaliser ma réservation
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default OrderPage;
