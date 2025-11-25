import { useState, SyntheticEvent, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  TextField,
  useTheme,
  InputAdornment,
  IconButton,
  Typography,
  Alert,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { UserContextType } from '../../../types.ts';
import { UserContext } from '../../../contexts/UserContext';
import countries from '../../../utils/Countries';
import {
  formatPhoneNumberWithSpaces,
  removeLeadingZero,
  onlyAllowLettersAndDashes,
  onlyAllowNumbers,
  sanitizePostalCode,
  onlyAllowNumbersAndLetters,
} from '../../../utils/utils.ts';
import Autocomplete from '@mui/material/Autocomplete';

const validatePassword = (password: string): string[] => {
  const errors: string[] = [];
  const minLength = 8;

  if (password.length < minLength) {
    errors.push(
      `Le mot de passe doit contenir au moins ${minLength} caractères.`,
    );
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une majuscule.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une minuscule.');
  }
  if (!/\d/.test(password)) {
    errors.push(
      'Le mot de passe doit contenir au moins une lettre et un chiffre.',
    );
  }
  if (!/[!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un caractère spécial.');
  }

  return errors;
};

const AccountCreationPage = () => {
  const { registerManager, registerProducer, userDetails }: UserContextType =
    useContext(UserContext);
  const navigate = useNavigate();

  const [gender, setGender] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [address, setAddress] = useState({
    street: '',
    number: '',
    poBox: '',
    postalCode: '',
    municipality: '',
    country: countries.find((c) => c.label === 'Belgique'),
  });
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const theme = useTheme();

  const handlePasswordFocus = () => {
    setPasswordTouched(true);
    setPasswordErrors(validatePassword(password)); // Validate the password
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setPasswordErrors(validatePassword(value)); // Validate the password
  };

  const resetForm = () => {
    setGender('');
    setCompanyName('');
    setLastName('');
    setFirstName('');
    setAddress({
      street: '',
      number: '',
      poBox: '',
      postalCode: '',
      municipality: '',
      country: countries.find((c) => c.label === 'Belgique'),
    });
    setPhone('');
    setEmail('');
    setRole('');
    setPassword('');
    setConfirmPassword('');
    setPasswordErrors([]);
    setPasswordTouched(false);
    setErrorMessage('');
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setErrorMessage('Les mots de passe ne correspondent pas');
      return;
    }

    if (passwordErrors.length > 0) {
      setErrorMessage(
        'Veuillez respecter les critères de validation du mot de passe.',
      );
      return;
    }

    if (
      !gender ||
      !lastName ||
      !firstName ||
      !address.street ||
      !address.number ||
      !address.postalCode ||
      !address.municipality ||
      !address.country ||
      !phone ||
      !email ||
      !password ||
      !confirmPassword
    ) {
      setErrorMessage('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (role === 'PRODUCER') {
      if (!companyName) {
        setErrorMessage("Le nom de l'entreprise est requis");
        return;
      }
      try {
        await registerProducer({
          gender,
          lastName,
          firstName,
          address: {
            ...address,
            country: address.country.label,
          },
          phone: `+${address.country?.phone || ''} ${phone}`,
          email,
          password,
          role,
          companyName,
          registrationDate: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Error during registration:', error);
        setErrorMessage('Cet email est déjà utilisé');
      }
    } else if (role === 'MANAGER') {
      try {
        await registerManager({
          gender,
          lastName,
          firstName,
          address: {
            ...address,
            country: address.country.label,
          },
          phone: `+${address.country?.phone || ''} ${phone}`,
          email,
          password,
          role,
          registrationDate: new Date().toISOString(),
          createdBy: userDetails || undefined,
        });
      } catch (error) {
        console.error('Error during registration:', error);
        setErrorMessage('Cet email est déjà utilisé');
      }
    }
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000); // Hide the success message after 5 seconds
    resetForm();
    navigate('/account/create');
  };

  const handleInputChange =
    (
      setter: React.Dispatch<React.SetStateAction<string>>,
      sanitizer?: (value: string) => string, // Optional sanitizer function to block unwanted characters
      maxLength?: number, // Optional maxLength
    ) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = sanitizer ? sanitizer(e.target.value) : e.target.value;
      if (maxLength && value.length > maxLength) {
        value = value.slice(0, maxLength); // Truncate to maxLength
      }
      setter(value);
    };

  const handleAddressChange =
    (
      field: keyof typeof address,
      sanitizer?: (value: string) => string,
      maxLength?: number,
    ) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = sanitizer ? sanitizer(e.target.value) : e.target.value;
      if (maxLength && value.length > maxLength) {
        value = value.slice(0, maxLength); // Truncate to maxLength
      }
      setAddress((prevAddress) => ({
        ...prevAddress,
        [field]: value,
      }));
    };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let phoneValue = e.target.value;
    phoneValue = onlyAllowNumbers(phoneValue); // To block non-digit characters

    if (address.country) {
      // To delete the leading zero
      phoneValue = removeLeadingZero(phoneValue, address.country.label);

      // To limit the phone number length
      const maxLength = address.country.maxLength || 10;
      if (phoneValue.length > maxLength) {
        phoneValue = phoneValue.slice(0, maxLength);
      }
    }
    // Format the phone number with spaces
    const formattedPhone = formatPhoneNumberWithSpaces(phoneValue);

    setPhone(formattedPhone);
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
          width: '60%',
        }}
      >
        <Typography variant="h4" component="h4" align="center" gutterBottom>
          {role === 'MANAGER'
            ? 'Créer un compte gestionnaire'
            : role === 'PRODUCER'
              ? 'Créer un compte producteur'
              : 'Créer un compte'}
        </Typography>
        {showSuccessMessage && (
          <Alert sx={{ marginBottom: 2 }} severity="success">
            Compte créé avec succès.
          </Alert>
        )}
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ marginBottom: 1 }}>
            <Grid item xs={6}>
              <FormControl>
                <FormLabel id="role">Rôle*</FormLabel>
                <RadioGroup
                  row
                  name="role"
                  aria-labelledby="role"
                  value={role}
                  onChange={handleInputChange(setRole)}
                >
                  <FormControlLabel
                    value="MANAGER"
                    control={<Radio />}
                    label="Gestionnaire"
                  />
                  <FormControlLabel
                    value="PRODUCER"
                    control={<Radio />}
                    label="Producteur"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            <Grid item xs={6}>
              <FormControl>
                <FormLabel id="gender">Civilité*</FormLabel>
                <RadioGroup
                  row
                  name="gender"
                  aria-labelledby="gender"
                  value={gender}
                  onChange={handleInputChange(setGender)}
                >
                  <FormControlLabel
                    value="F"
                    control={<Radio />}
                    label="Madame"
                  />
                  <FormControlLabel
                    value="M"
                    control={<Radio />}
                    label="Monsieur"
                  />
                  <FormControlLabel
                    value="O"
                    control={<Radio />}
                    label="Autre"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid
              item
              xs={6}
              sx={{
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              {role === 'PRODUCER' && (
                <TextField
                  fullWidth
                  id="companyName"
                  name="companyName"
                  label="Nom de l'entreprise*"
                  variant="outlined"
                  size="small"
                  value={companyName}
                  onChange={handleInputChange(setCompanyName)}
                />
              )}
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                id="lastName"
                name="lastName"
                label="Nom*"
                variant="outlined"
                size="small"
                value={lastName}
                onChange={handleInputChange(
                  setLastName,
                  onlyAllowLettersAndDashes,
                  100,
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                id="firstName"
                name="firstName"
                label="Prénom*"
                variant="outlined"
                size="small"
                value={firstName}
                onChange={handleInputChange(
                  setFirstName,
                  onlyAllowLettersAndDashes,
                )}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                id="street"
                name="street"
                label="Rue*"
                variant="outlined"
                size="small"
                value={address.street}
                onChange={handleAddressChange(
                  'street',
                  onlyAllowLettersAndDashes,
                  100,
                )}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                id="number"
                name="number"
                label="Numéro*"
                variant="outlined"
                size="small"
                value={address.number}
                onChange={handleAddressChange('number', onlyAllowNumbers, 5)}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                id="poBox"
                name="poBox"
                label="Boite (optionnel)"
                size="small"
                variant="outlined"
                value={address.poBox}
                onChange={handleAddressChange(
                  'poBox',
                  onlyAllowNumbersAndLetters,
                  15,
                )}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            <Grid item xs={5}>
              <TextField
                fullWidth
                id="municipality"
                name="municipality"
                label="Ville*"
                variant="outlined"
                size="small"
                value={address.municipality}
                onChange={handleAddressChange(
                  'municipality',
                  onlyAllowLettersAndDashes,
                  100,
                )}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                id="postalCode"
                name="postalCode"
                label="Code postal*"
                size="small"
                variant="outlined"
                value={address.postalCode}
                onChange={handleAddressChange('postalCode', (value) =>
                  sanitizePostalCode(value, 10),
                )}
              />
            </Grid>
            <Grid item xs={4}>
              <Autocomplete
                disablePortal
                disableClearable
                options={countries}
                id="country"
                getOptionLabel={(option) => option.label}
                renderInput={(params) => (
                  <TextField {...params} label="Pays*" />
                )}
                value={address.country}
                size="small"
                onChange={(_event, newValue) => {
                  setAddress((prevAddress) => ({
                    ...prevAddress,
                    country: newValue,
                  }));
                  setPhone(''); // Clear the phone number input
                }}
                isOptionEqualToValue={(option, value) =>
                  option.label === value.label
                }
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                id="email"
                type="email"
                name="email"
                label="Adresse email*"
                variant="outlined"
                value={email}
                size="small"
                onChange={handleInputChange(setEmail)}
              />
            </Grid>
            <Grid item xs={1.9}>
              <TextField
                fullWidth
                id="phonePrefixe"
                name="phonePrefixe"
                label="Indicatif"
                variant="outlined"
                value={address.country ? `+${address.country.phone}` : ''}
                size="small"
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>
            <Grid item xs={4.1}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Numéro de téléphone*"
                variant="outlined"
                value={phone}
                size="small"
                onChange={handlePhoneChange}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                label="Mot de passe*"
                variant="outlined"
                value={password}
                size="small"
                onFocus={handlePasswordFocus}
                onChange={handlePasswordChange}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)} // Switch the state
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}{' '}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                label="Confirmation du mot de passe*"
                variant="outlined"
                value={confirmPassword}
                size="small"
                onChange={handleInputChange(setConfirmPassword)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        } // Switch the state to see the password
                        edge="end"
                      >
                        {showConfirmPassword ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}{' '}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            {passwordTouched && passwordErrors.length > 0 && (
              <Box sx={{ color: theme.palette.error.main, marginTop: 1 }}>
                <ul>
                  {passwordErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </Box>
            )}

            {errorMessage && (
              <Box sx={{ color: theme.palette.error.main, marginBottom: 2 }}>
                <ul>
                  <li>{errorMessage}</li>
                </ul>
              </Box>
            )}
          </Grid>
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

export default AccountCreationPage;
