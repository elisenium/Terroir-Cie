import { Box, Container, Typography, useTheme } from '@mui/material';
import logo from '../../assets/logo/logo.png';

interface HeaderProps {
  title: string;
  version: number;
}

const Header = ({ title }: HeaderProps) => {
  const theme = useTheme();

  return (
    <Box
      component="header"
      sx={{
        px: 2,
        backgroundColor:
          theme.palette.mode === 'light'
            ? theme.palette.primary.light
            : theme.palette.primary.dark,
        color: (theme) => theme.palette.primary.contrastText,
      }}
    >
      <Container maxWidth="sm">
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            py: 1,
          }}
        >
          <img
            src={logo}
            alt="Logo Terroir & Cie"
            style={{ width: 70, height: 70 }}
          />
          <Typography
            variant="h2"
            sx={{
              textAlign: 'center',
              color: (theme) => theme.palette.customColors.beige,
            }}
          >
            {title}
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Header;
