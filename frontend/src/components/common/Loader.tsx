import { Box, Typography } from '@mui/material';
import { keyframes } from '@mui/system';
import logo from '../../assets/logo/logo3.png';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

interface LoaderProps {
  text?: string;
  size?: number;
}

const Loader = ({
  text = 'Chargement en cours...',
  size = 100,
}: LoaderProps) => {
  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      <Box
        component="img"
        src={logo}
        alt="Chargement..."
        sx={{
          width: size,
          height: size,
          animation: `${spin} 3s linear infinite`,
        }}
      />
      <Typography
        variant="body2"
        sx={{ mt: 2, fontStyle: 'normal', color: 'gray' }}
      >
        {text}
      </Typography>
    </Box>
  );
};

export default Loader;
