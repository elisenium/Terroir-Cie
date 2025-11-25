import { Box, Typography, useTheme, Link } from '@mui/material';
import { Copyright } from '@mui/icons-material';
import map from '../../../src/assets/images/map.png';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { UserContext } from '../../contexts/UserContext';
import { VolunteerContext } from '../../contexts/VolunteerContext';

const Footer = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { token } = useContext(VolunteerContext);
  const { authenticatedUser } = useContext(UserContext); // Access authenticatedUser

  const handleBenevolePortalClick = () => {
    navigate('/volunteer-login');
  };

  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        backgroundColor:
          theme.palette.mode === 'light'
            ? theme.palette.primary.light
            : theme.palette.primary.dark,
        color: theme.palette.primary.contrastText,
        position: 'relative',
      }}
    >
      <Box
        sx={{
          px: 5,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
        }}
      >
        {/* Map */}
        <Box
          sx={{
            flex: '1 1 15%',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <img
            src={map}
            alt="Map"
            style={{
              width: '250px',
              height: '150px',
              objectFit: 'contain',
            }}
          />
        </Box>

        {/* Address */}
        <Box
          sx={{
            flex: '1 1 15%',
          }}
        >
          <Typography variant="h6" fontWeight="bold" textAlign="left">
            ADRESSE
          </Typography>
          <Typography textAlign="left">Rue du Bon Terroir, 7</Typography>
          <Typography textAlign="left">6980 Valfontaine</Typography>
          <Typography textAlign="left">Belgique</Typography>
        </Box>

        {/* Contact */}
        <Box
          sx={{
            flex: '1 1 15%',
          }}
        >
          <Typography variant="h6" fontWeight="bold" textAlign="left">
            CONTACT
          </Typography>
          <Typography textAlign="left">
            <strong>Téléphone :</strong> +32 84 987 654
          </Typography>
          <Typography textAlign="left">
            <strong>Email : </strong>
            <Link
              href="mailto:contact@terroiretcie.be"
              sx={{
                cursor: 'pointer',
                textDecoration: 'underline',
                color: 'blue',
              }}
            >
              contact@terroiretcie.be
            </Link>
          </Typography>
        </Box>

        {/* Opening hours */}
        <Box
          sx={{
            flex: '1 1 15%',
          }}
        >
          <Typography variant="h6" fontWeight="bold" textAlign="left">
            HORAIRES
          </Typography>
          <Typography textAlign="left">
            <strong>Lundi :</strong> Fermé
          </Typography>
          <Typography textAlign="left">
            <strong>Mardi :</strong> 16h - 20h
          </Typography>
          <Typography textAlign="left">
            <strong>Mercredi :</strong> Fermé
          </Typography>
          <Typography textAlign="left">
            <strong>Jeudi :</strong> 18h - 21h
          </Typography>
          <Typography textAlign="left">
            <strong>Vendredi :</strong> Fermé
          </Typography>
          <Typography textAlign="left">
            <strong>Week-end :</strong> Fermé
          </Typography>
        </Box>

        {/* Link to Volunteer Portal */}
        {!token &&
          !authenticatedUser && ( // Displays button only if no volunteer or else is connected
            <Box
              sx={{
                flex: '1 1 5%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  color: 'blue',
                }}
                onClick={handleBenevolePortalClick}
              >
                Portail bénévole
              </Typography>
            </Box>
          )}
      </Box>
      {/* Copyright */}
      <Box mt={4}>
        <Typography variant="body2" textAlign="center">
          <Copyright fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
          OMEOSTeam
        </Typography>
      </Box>
    </Box>
  );
};

export default Footer;
