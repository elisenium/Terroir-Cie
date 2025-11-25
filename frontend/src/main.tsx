import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import './index.css';
import '@fontsource/roboto/700.css';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import App from './components/App/index.tsx';
import theme from './themes.ts';

import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.tsx';
import ViewNotificationPage from './components/pages/Producer/ViewNotificationPage.tsx';
import HomePage from './components/pages/HomePage/HomePage.tsx';
import RegisterPage from './components/pages/RegisterPage/RegisterPage.tsx';
import LoginPage from './components/pages/LoginPage/LoginPage.tsx';
import UserPage from './components/pages/User/UserPage.tsx';
import AccountCreationPage from './components/pages/Manager/AccountCreationPage.tsx';
import OrderPage from './components/pages/Reservation/OrderPage.tsx';
import ReservationListPage from './components/pages/Reservation/ReservationListPage.tsx';
import VolunteerLoginPage from './components/pages/Volunteer/VolunteerLoginPage.tsx';
import StockListPage from './components/pages/Stock/StockListPage.tsx';
import ConfigurationPage from './components/pages/Manager/ConfigurationPage.tsx';
import ViewBatchPage from './components/pages/Producer/ViewBatchPage.tsx';
import BatchCreationPage from './components/pages/Producer/BatchCreationPage.tsx';
import ViewReservation from './components/pages/User/ViewReservation.tsx';
import RegisterSalePage from './components/pages/Stock/RegisterSalePage.tsx';

import { SearchContextProvider } from './contexts/SearchContext.tsx';
import { UserContextProvider } from './contexts/UserContext.tsx';
import { CartContextProvider } from './contexts/CartContext';
import { BatchContextProvider } from './contexts/BatchContext.tsx';
import { OpenSaleProvider } from './contexts/OpenSaleContext.tsx';

import BatchPage from './components/pages/Manager/BatchPage.tsx';
import DashboardPage from './components/pages/Manager/DashboardPage.tsx';
import { ProductContextProvider } from './contexts/ProductContext.tsx';
import { StockContextProvider } from './contexts/StockContext.tsx';
import { ReservationContextProvider } from './contexts/ReservationContext.tsx';
import { VolunteerContextProvider } from './contexts/VolunteerContext.tsx';
import { NotificationContextProvider } from './contexts/NotificationContext.tsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: '',
        element: <HomePage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'account',
        element: (
          <ProtectedRoute>
            <UserPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'reservations',
        element: (
          <ProtectedRoute allowedRoles={['CUSTOMER']}>
            <ViewReservation />
          </ProtectedRoute>
        ),
      },
      {
        path: 'volunteer-login',
        element: <VolunteerLoginPage />,
      },
      {
        path: 'reservations-list',
        element: (
          <ProtectedRoute allowVolunteer={true} allowedRoles={['MANAGER']}>
            <ReservationListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'stocks-list',
        element: (
          <ProtectedRoute allowVolunteer={true} allowedRoles={['MANAGER']}>
            <StockListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'account/create',
        element: (
          <ProtectedRoute allowedRoles={['MANAGER']}>
            <AccountCreationPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'manager/configuration',
        element: (
          <ProtectedRoute allowedRoles={['MANAGER']}>
            <ConfigurationPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'manager/dashboard',
        element: (
          <ProtectedRoute allowedRoles={['MANAGER']}>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'manager/batches',
        element: (
          <ProtectedRoute allowedRoles={['MANAGER']}>
            <BatchPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/open-sale',
        element: (
          <ProtectedRoute allowVolunteer={true} allowedRoles={['MANAGER']}>
            <RegisterSalePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'producer/my-batch',
        element: (
          <ProtectedRoute allowedRoles={['PRODUCER']}>
            <ViewBatchPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'producer/add-batch',
        element: (
          <ProtectedRoute allowedRoles={['PRODUCER']}>
            <BatchCreationPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/producer/notifications',
        element: (
          <ProtectedRoute allowedRoles={['PRODUCER']}>
            <ViewNotificationPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'cart',
        element: (
          <ProtectedRoute allowedRoles={['CUSTOMER']}>
            <OrderPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SearchContextProvider>
        <UserContextProvider>
          <CartContextProvider>
            <VolunteerContextProvider>
              <BatchContextProvider>
                <ProductContextProvider>
                  <StockContextProvider>
                    <ReservationContextProvider>
                      <NotificationContextProvider>
                        <ViewNotificationPage />
                        <OpenSaleProvider>
                          <RouterProvider router={router} />
                        </OpenSaleProvider>
                      </NotificationContextProvider>
                    </ReservationContextProvider>
                  </StockContextProvider>
                </ProductContextProvider>
              </BatchContextProvider>
            </VolunteerContextProvider>
          </CartContextProvider>
        </UserContextProvider>
      </SearchContextProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
