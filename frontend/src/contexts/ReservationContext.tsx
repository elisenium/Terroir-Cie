import {
  createContext,
  useState,
  ReactNode,
  useEffect,
  useContext,
} from 'react';
import {
  fetchClientReservations,
  fetchReservationDetails,
  updateReservationStatus,
  fetchReservations,
} from '../services/reservationService';
import { Reservation, ReservationContextType } from '../types';
import { getAuthenticatedUser } from '../utils/session';
import { UserContext } from './UserContext';

const defaultReservationContext: ReservationContextType = {
  reservations: null,
  loading: true,
  error: null,
  refreshReservations: async () => {},
  updateStatus: async () => {},
  loadReservationDetails: async () => [],
  loadAllReservations: async () => {},
};

const ReservationContext = createContext<ReservationContextType>(
  defaultReservationContext,
);

const ReservationContextProvider = ({ children }: { children: ReactNode }) => {
  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userDetails, authenticatedUser } = useContext(UserContext);

  const loadAllReservations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchReservations();
      setReservations(data);
    } catch (err) {
      setError('Erreur lors du chargement des réservations.');
      console.error('loadReservations::error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadReservations = async () => {
    setLoading(true);
    setError(null);
    try {
      const authenticatedUser = getAuthenticatedUser();
      if (!authenticatedUser || !authenticatedUser.id) {
        throw new Error('Utilisateur non authentifié.');
      }

      const data = await fetchClientReservations(authenticatedUser.id);
      const reservationsWithDetails = await Promise.all(
        data.map(async (reservation) => {
          const lines = await fetchReservationDetails(
            reservation.reservationNum,
          );
          return { ...reservation, lines };
        }),
      );
      setReservations(reservationsWithDetails);
    } catch (err) {
      setError('Erreur lors du chargement des réservations.');
      console.error('loadReservations::error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadReservationDetails = async (reservationNum: number) => {
    try {
      const details = await fetchReservationDetails(reservationNum);
      return details;
    } catch (err) {
      console.error(
        'Erreur lors du chargement des détails de la réservation :',
        err,
      );
      throw err;
    }
  };

  const updateStatus = async (
    reservationNum: number,
    newStatus: 'CANCELLED' | 'RETRIEVED' | 'ABANDONED',
    token: string,
  ) => {
    try {
      await updateReservationStatus(reservationNum, newStatus, token);
      await loadReservations();
      await loadAllReservations();
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut :', err);
      throw err;
    }
  };

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        if (
          authenticatedUser &&
          authenticatedUser.id &&
          userDetails?.role === 'CUSTOMER'
        ) {
          await loadReservations();
        } else {
          await loadAllReservations();
        }
      } catch (err) {
        console.error('Erreur lors du chargement des réservations :', err);
      }
    };

    fetchReservations();
  }, [authenticatedUser, userDetails?.role]);

  const contextValue: ReservationContextType = {
    reservations,
    loading,
    error,
    refreshReservations: loadReservations,
    updateStatus,
    loadReservationDetails,
    loadAllReservations,
  };

  return (
    <ReservationContext.Provider value={contextValue}>
      {children}
    </ReservationContext.Provider>
  );
};
export { ReservationContext, ReservationContextProvider };
