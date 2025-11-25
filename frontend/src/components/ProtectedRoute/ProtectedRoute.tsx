import { Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { UserContext } from '../../contexts/UserContext';
import { VolunteerContext } from '../../contexts/VolunteerContext';
import Loader from '../common/Loader';

interface ProtectedRouteProps {
  children: JSX.Element;
  allowedRoles?: string[]; // Roles allowed to access the route
  allowVolunteer?: boolean; // Whether volunteers with a token are allowed
}

const ProtectedRoute = ({
  children,
  allowedRoles = [],
  allowVolunteer = false,
}: ProtectedRouteProps) => {
  const { userDetails, authenticatedUser } = useContext(UserContext);
  const { token } = useContext(VolunteerContext);

  // Show loading screen if userDetails or token is being fetched
  if (authenticatedUser && !userDetails && !token) {
    return <Loader text="Chargement..." />;
  }

  // Allow access if no props are provided and the user is authenticated
  if (!allowedRoles.length && !allowVolunteer && authenticatedUser) {
    return children;
  }

  // Allow access if the user is a volunteer and volunteers are allowed
  if (allowVolunteer && token) {
    return children;
  }

  // Allow access if the user has one of the allowed roles
  if (userDetails && allowedRoles.includes(userDetails.role)) {
    return children;
  }

  // Redirect producers to '/producer/my-batch'
  if (userDetails?.role === 'PRODUCER') {
    return <Navigate to="/producer/my-batch" />;
  }

  // Redirect customers and managers to the homepage
  if (userDetails?.role === 'CUSTOMER' || userDetails?.role === 'MANAGER') {
    return <Navigate to="/" />;
  }

  // Redirect to login if neither condition is met
  return <Navigate to="/login" />;
};

export default ProtectedRoute;
