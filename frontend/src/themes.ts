import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    customColors: {
      green: string;
      red: string;
      brown: string;
      beige: string;
      orange: string;
    };
  }

  interface PaletteOptions {
    customColors?: {
      green?: string;
      red?: string;
      brown?: string;
      beige?: string;
      orange?: string;
    };
  }
}

const theme = createTheme({
  palette: {
    primary: {
      main: '#3A6351', // Green
    },
    secondary: {
      main: '#9b111e', // Red
    },
    customColors: {
      green: '#3A6351',
      red: '#9b111e',
      brown: '#3e2723',
      beige: '#fbf8f5',
      orange: '#ff6f00',
    },
  },
});

export default theme;
