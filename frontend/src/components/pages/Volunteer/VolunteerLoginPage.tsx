import { useState, SyntheticEvent, useContext } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { VolunteerContext } from '../../../contexts/VolunteerContext';

const VolunteerLoginPage = () => {
  const [inputValue, setInputValue] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const { loginVolunteer } = useContext(VolunteerContext);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '') {
      setErrorMessage('Le code bénévole est requis');
      return;
    }
    try {
      await loginVolunteer(inputValue);
      setErrorMessage('');
      navigate('/reservations-list');
    } catch (err) {
      setErrorMessage('Code invalide');
    }
  };

  const handleInputChange = (e: SyntheticEvent) => {
    const input = e.target as HTMLInputElement;
    setInputValue(input.value);
  };

  return (
    <Box>
      <Typography
        variant="h3"
        component="h1"
        align="center"
        gutterBottom
        sx={{ marginTop: 2 }}
      >
        Portail bénévole
      </Typography>

      <Box
        sx={{
          minHeight: '50vh',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            margin: 'auto',
            padding: 3,
            backgroundColor: 'white',
            borderRadius: 4,
            boxShadow: 2,
            width: '35%',
          }}
        >
          <Typography variant="h4" component="h4" align="center" gutterBottom>
            Entrez votre code bénévole
          </Typography>
          <form onSubmit={handleSubmit}>
            <Box sx={{ marginBottom: 2 }}>
              <TextField
                fullWidth
                id="input"
                type="text"
                name="input"
                label="Code"
                variant="outlined"
                value={inputValue}
                onChange={handleInputChange}
              />
            </Box>
            {errorMessage && (
              <Box sx={{ color: 'red', marginBottom: 2 }}>{errorMessage}</Box>
            )}
            <Box>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
              >
                Confirmer
              </Button>
            </Box>
          </form>
        </Box>
      </Box>
    </Box>
  );
};

export default VolunteerLoginPage;
