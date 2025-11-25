import { useEffect, useState, useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Footer from '../Footer';
import Header from '../Header';
import { UserContextType } from '../../types';
import NavBar from '../Navbar';

import { UserContext } from '../../contexts/UserContext';
import Box from '@mui/material/Box';
import { Container } from '@mui/material';

const App = () => {
  const [actionToBePerformed, setActionToBePerformed] = useState(false);
  const { loginUser } = useContext<UserContextType>(UserContext);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      loginUser(JSON.parse(storedUser), true);
    } else {
      const sessionUser = sessionStorage.getItem('user');
      if (sessionUser) {
        loginUser(JSON.parse(sessionUser), false);
      }
    }
  }, [loginUser]);
  const clearActionToBePerformed = () => {
    setActionToBePerformed(false);
  };

  const fullAppContext = {
    actionToBePerformed,
    clearActionToBePerformed,
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: '100%',
        backgroundSize: 'cover',
        backgroundColor: '#f0f0f0',
      }}
    >
      <Header title="Terroir & Cie" version={0 + 1} />
      <Container
        component="main"
        sx={{
          flex: '1',
        }}
        disableGutters
        maxWidth={false}
      >
        <NavBar />
        <Outlet context={fullAppContext} />
      </Container>

      <Footer />
    </Box>
  );
};

export default App;
