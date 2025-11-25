import { useState, SyntheticEvent, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, TextField, useTheme } from '@mui/material';
import { UserContextType, UserLogin } from '../../../types';
import { UserContext } from '../../../contexts/UserContext';
import { NotificationContext } from '../../../contexts/NotificationContext';
import { StockContext } from '../../../contexts/StockContext';
import {
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Typography,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { BatchContext } from '../../../contexts/BatchContext';

const LoginPage = () => {
  const { userDetails } = useContext(UserContext);
  const { loginUser, authenticatedUser }: UserContextType =
    useContext(UserContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const theme = useTheme();
  const { fetchNotifications } = useContext(NotificationContext);
  const { fetchAllStocks } = useContext(StockContext);
  const { fetchBatchData } = useContext(BatchContext);

  useEffect(() => {
    if (authenticatedUser && userDetails?.role) {
      if (userDetails.role === 'PRODUCER') {
        fetchNotifications();
        navigate('/producer/my-batch');
      } else if (userDetails.role === 'MANAGER') {
        fetchAllStocks();
        fetchBatchData();
        navigate('/');
      } else {
        navigate('/');
      }
    }
  }, [
    authenticatedUser,
    userDetails,
    navigate,
    fetchNotifications,
    fetchAllStocks,
    fetchBatchData,
  ]);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    try {
      if (password.length === 0 && email.length === 0) {
        setErrorMessage('Email et mot de passe requis');
        return;
      } else if (password.length === 0) {
        setErrorMessage('Mot de passe requis');
        return;
      } else if (email.length === 0) {
        setErrorMessage('Email requis');
        return;
      }
      await loginUser({ email, password } as UserLogin, rememberMe);
    } catch (err) {
      console.error('login error:', err);
      setErrorMessage('Email ou mot de passe incorrect');
    }
  };

  const handleEmailInputChange = (e: SyntheticEvent) => {
    const input = e.target as HTMLInputElement;
    setEmail(input.value);
  };

  const handlePasswordChange = (e: SyntheticEvent) => {
    const input = e.target as HTMLInputElement;
    setPassword(input.value);
  };

  const handleRegisterClick = () => {
    navigate('/register');
  };

  const handleRememberMeChange = (e: SyntheticEvent) => {
    const input = e.target as HTMLInputElement;
    setRememberMe(input.checked);
  };

  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          margin: 'auto',
          marginTop: 1,
          marginBottom: 1,
          padding: 3,
          backgroundColor: 'white',
          borderRadius: 4,
          boxShadow: 2,
          width: '35%',
          heigh: 'fit-content',
        }}
      >
        <Typography variant="h4" component="h4" align="center" gutterBottom>
          Se connecter
        </Typography>
        <form onSubmit={handleSubmit}>
          <Box sx={{ marginBottom: 2 }}>
            <TextField
              fullWidth
              id="email"
              type="email"
              name="email"
              label="Adresse email"
              variant="outlined"
              value={email}
              onChange={handleEmailInputChange}
              InputLabelProps={{
                sx: {
                  '&.Mui-focused': {
                    color: '#3a6351',
                  },
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&.Mui-focused fieldset': {
                    borderColor: theme.palette.customColors.green,
                  },
                },
              }}
            />
          </Box>
          <Box sx={{ marginBottom: 2 }}>
            <TextField
              fullWidth
              id="password"
              type={showConfirmPassword ? 'text' : 'password'}
              name="password"
              label="Mot de passe"
              variant="outlined"
              value={password}
              onChange={handlePasswordChange}
              InputLabelProps={{
                sx: {
                  '&.Mui-focused': {
                    color: '#3a6351',
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      } // Switch the state to see the password
                      edge="end"
                      aria-label={
                        showConfirmPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&.Mui-focused fieldset': {
                    borderColor: theme.palette.customColors.green,
                  },
                },
              }}
            />
          </Box>
          {errorMessage && (
            <Box sx={{ color: 'red', marginBottom: 2 }}>{errorMessage}</Box>
          )}
          <Typography variant="body2" align="right" gutterBottom>
            Pas encore client(e) ?&nbsp;
            <Box
              component="span"
              onClick={handleRegisterClick}
              sx={{
                color: 'blue',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Inscrivez-vous
            </Box>
            &nbsp;!
          </Typography>
          <Box sx={{ marginBottom: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={rememberMe}
                  onChange={handleRememberMeChange}
                  color="primary"
                  name="rememberMe"
                />
              }
              label="Rester connecté(e)"
            />
          </Box>
          <Box>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              sx={{
                backgroundColor: theme.palette.customColors.green,
                '&:hover': {
                  backgroundColor: theme.palette.customColors.red,
                },
              }}
            >
              Confirmer
            </Button>
          </Box>
        </form>
      </Box>
    </Box>
  );
};

export default LoginPage;
