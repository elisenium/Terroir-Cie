import { useContext, useState } from 'react';
import { UserContext } from '../../../contexts/UserContext';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  TextField,
  Button,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff, Edit } from '@mui/icons-material';
import { validatePassword } from '../../../utils/utils.ts';
import theme from '../../../themes.ts';
import { Manager, Producer } from '../../../types.ts';

const UserPage = () => {
  const { authenticatedUser, userDetails, changePassword } =
    useContext(UserContext);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showPasswordFields, setShowPasswordFields] = useState(false);

  if (!userDetails) {
    return <Typography>Chargement des informations utilisateur...</Typography>;
  }

  const address = userDetails.address || {};

  const handlePasswordFocus = () => {
    setPasswordTouched(true);
    setPasswordErrors(validatePassword(newPassword));
  };

  const getWelcomeMessage = (
    gender: string,
    firstName: string,
    lastName: string,
  ): string => {
    switch (gender) {
      case 'F':
        return `Bienvenue Madame ${firstName} ${lastName} !`;
      case 'M':
        return `Bienvenue Monsieur ${firstName} ${lastName} !`;
      case 'O':
      default:
        return `Bienvenue ${firstName} ${lastName} !`;
    }
  };

  const resetPasswordFields = () => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors([]);
    setPasswordTouched(false);
    setErrorMessage('');
    setSuccessMessage('');
    setShowPasswordFields(false);
    setShowOldPassword(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handlePasswordChange = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    if (!oldPassword) {
      setErrorMessage('Veuillez entrer votre ancien mot de passe.');
      setIsSubmitting(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Les mots de passe ne correspondent pas.');
      setIsSubmitting(false);
      return;
    }

    const errors = validatePassword(newPassword);
    if (errors.length > 0) {
      setPasswordErrors(errors);
      setIsSubmitting(false);
      return;
    }

    if (newPassword === oldPassword) {
      setErrorMessage(
        "Le nouveau mot de passe doit être différent de l'ancien.",
      );
      setIsSubmitting(false);
      return;
    }

    try {
      console.log(oldPassword, newPassword, confirmPassword);
      await changePassword(oldPassword, newPassword, confirmPassword);
      setSuccessMessage('Mot de passe modifié avec succès.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        resetPasswordFields();
      }, 5000);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          'Une erreur est survenue lors de la modification du mot de passe.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ padding: 2 }}>
      {authenticatedUser && (
        <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
          {getWelcomeMessage(
            userDetails.gender,
            userDetails.firstName,
            userDetails.lastName,
          )}
        </Typography>
      )}
      <Typography
        variant="h3"
        component="h1"
        align="center"
        gutterBottom
        sx={{ marginTop: 2 }}
      ></Typography>

      {/* User Profile Tab */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          marginTop: 4,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 4,
            width: '100%',
            flexWrap: 'wrap',
          }}
        >
          {/* Card 1: General informations */}
          <Paper
            sx={{
              width: '80%',
              maxWidth: '600px',
              padding: 2,
              boxShadow: 3,
              borderRadius: 2,
            }}
          >
            <Typography variant="h5" gutterBottom textAlign="center">
              Informations Générales
            </Typography>
            <TableContainer>
              <Table>
                <TableBody>
                  {userDetails.role === 'PRODUCER' && (
                    <TableRow>
                      <TableCell>
                        <strong>Nom d'entreprise :</strong>
                      </TableCell>
                      <TableCell>
                        {(userDetails as Producer).companyName ||
                          'Non spécifié'}
                      </TableCell>
                    </TableRow>
                  )}
                  {userDetails.role === 'MANAGER' && (
                    <TableRow>
                      <TableCell>
                        <strong>Compte créé par :</strong>
                      </TableCell>
                      <TableCell>
                        {(userDetails as Manager).createdBy?.lastName}{' '}
                        {(userDetails as Manager).createdBy?.firstName} (
                        {(userDetails as Manager).createdBy?.email ||
                          'Non spécifié'}
                        )
                      </TableCell>
                    </TableRow>
                  )}
                  <TableRow>
                    <TableCell>
                      <strong>Nom :</strong>
                    </TableCell>
                    <TableCell>{userDetails.lastName}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Prénom :</strong>
                    </TableCell>
                    <TableCell>{userDetails.firstName}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Civilité :</strong>
                    </TableCell>
                    <TableCell>
                      {userDetails.gender || 'Non spécifié'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Email :</strong>
                    </TableCell>
                    <TableCell>{userDetails.email}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Numéro de téléphone :</strong>
                    </TableCell>
                    <TableCell>{userDetails.phone || 'Non spécifié'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Date d'inscription :</strong>
                    </TableCell>
                    <TableCell>
                      {new Date(
                        userDetails.registrationDate,
                      ).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Mot de passe :</TableCell>
                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                      >
                        <Typography>*********</Typography>
                        <IconButton
                          onClick={() => setShowPasswordFields(true)}
                          aria-label="Modifier le mot de passe"
                        >
                          <Edit
                            sx={{
                              color: (theme) =>
                                theme.palette.customColors.green,
                            }}
                          />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>

                  {showPasswordFields && (
                    <TableRow>
                      <TableCell colSpan={2} sx={{ padding: 0 }}>
                        <Box
                          sx={{
                            margin: '0 auto',
                            padding: 1.5,
                            backgroundColor: '#f9f9f9',
                            borderRadius: 2,
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 1,
                            }}
                          >
                            <TextField
                              name="oldPassword"
                              size="small"
                              type={showOldPassword ? 'text' : 'password'}
                              label="Ancien mot de passe"
                              value={oldPassword}
                              onChange={(e) => setOldPassword(e.target.value)}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      onClick={() =>
                                        setShowOldPassword(!showOldPassword)
                                      }
                                    >
                                      {showOldPassword ? (
                                        <VisibilityOff />
                                      ) : (
                                        <Visibility />
                                      )}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                            />
                            <TextField
                              name="newPassword"
                              size="small"
                              type={showPassword ? 'text' : 'password'}
                              label="Nouveau mot de passe"
                              value={newPassword}
                              onFocus={handlePasswordFocus}
                              onChange={(e) => {
                                setNewPassword(e.target.value);
                                setPasswordErrors(
                                  validatePassword(e.target.value),
                                );
                              }}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      onClick={() =>
                                        setShowPassword(!showPassword)
                                      }
                                    >
                                      {showPassword ? (
                                        <VisibilityOff />
                                      ) : (
                                        <Visibility />
                                      )}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                            />
                            <TextField
                              name="confirmPassword"
                              size="small"
                              type={showConfirmPassword ? 'text' : 'password'}
                              label="Confirmer le mot de passe"
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      onClick={() =>
                                        setShowConfirmPassword(
                                          !showConfirmPassword,
                                        )
                                      }
                                    >
                                      {showConfirmPassword ? (
                                        <VisibilityOff />
                                      ) : (
                                        <Visibility />
                                      )}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                            />
                            {passwordTouched && passwordErrors.length > 0 && (
                              <Box
                                sx={{
                                  color: theme.palette.error.main,
                                  fontSize: '0.875rem',
                                }}
                              >
                                <ul>
                                  {passwordErrors.map((error, index) => (
                                    <li key={index}>{error}</li>
                                  ))}
                                </ul>
                              </Box>
                            )}
                            {successMessage && (
                              <Typography
                                color="success.main"
                                variant="body2"
                                gutterBottom
                              >
                                {successMessage}
                              </Typography>
                            )}
                            {errorMessage && (
                              <Typography
                                color="error"
                                variant="body2"
                                gutterBottom
                              >
                                {errorMessage}
                              </Typography>
                            )}
                            <Box sx={{ display: 'flex', gap: 2 }}>
                              <Button
                                type="button"
                                variant="contained"
                                color="primary"
                                onClick={handlePasswordChange}
                                disabled={
                                  isSubmitting ||
                                  !newPassword ||
                                  !confirmPassword
                                }
                                sx={{
                                  backgroundColor:
                                    theme.palette.customColors.green,
                                  '&:hover': {
                                    backgroundColor:
                                      theme.palette.customColors.red,
                                  },
                                }}
                              >
                                Enregistrer
                              </Button>
                              <Button
                                type="button"
                                variant="text"
                                color="secondary"
                                onClick={resetPasswordFields}
                              >
                                Annuler
                              </Button>
                            </Box>
                          </Box>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Card 2: Address */}
          <Paper
            sx={{
              width: '80%',
              maxWidth: '600px',
              maxHeight: '370px',
              padding: 2,
              boxShadow: 3,
              borderRadius: 2,
            }}
          >
            <Typography variant="h5" gutterBottom textAlign="center">
              Adresse
            </Typography>
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <strong>Rue :</strong>
                    </TableCell>
                    <TableCell>{address.street || 'Non spécifié'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Numéro :</strong>
                    </TableCell>
                    <TableCell>{address.number || 'Non spécifié'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Boîte (optionnel) :</strong>
                    </TableCell>
                    <TableCell>{address.poBox || 'Non spécifié'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Ville :</strong>
                    </TableCell>
                    <TableCell>
                      {address.municipality || 'Non spécifié'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Code postal :</strong>
                    </TableCell>
                    <TableCell>
                      {address.postalCode || 'Non spécifié'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <strong>Pays :</strong>
                    </TableCell>
                    <TableCell>{address.country || 'Non spécifié'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default UserPage;
