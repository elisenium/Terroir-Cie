import { useContext, useState } from 'react';
import { UserContext } from '../../contexts/UserContext';
import { CartContext } from '../../contexts/CartContext';
import { VolunteerContext } from '../../contexts/VolunteerContext';
import { SearchContext } from '../../contexts/SearchContext';
import {
  AppBar,
  Toolbar,
  Button,
  TextField,
  Box,
  Badge,
  MenuItem,
  Menu,
  IconButton,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { NotificationContext } from '../../contexts/NotificationContext';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { ArrowDropDownIcon, ArrowRightIcon } from '@mui/x-date-pickers';

const NavBar = () => {
  const { openPopover, getUnreadNotificationsCount } =
    useContext(NotificationContext);
  const { authenticatedUser, clearUser, userDetails } = useContext(UserContext);
  const { token, clearVolunteer } = useContext(VolunteerContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { searchQuery, setSearchQuery } = useContext(SearchContext);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const { getTotalItems } = useContext(CartContext);
  const totalItems = getTotalItems();
  const [anchorElGestion, setAnchorElGestion] = useState<null | HTMLElement>(
    null,
  );
  const [anchorElAdministrative, setAnchorElAdministrative] =
    useState<null | HTMLElement>(null);
  const [anchorElOperational, setAnchorElOperational] =
    useState<null | HTMLElement>(null);

  const handleOpenGestionMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElGestion(event.currentTarget);
  };

  const handleCloseGestionMenu = () => {
    setAnchorElGestion(null);
    setAnchorElAdministrative(null);
    setAnchorElOperational(null);
  };

  const handleOpenAdministrativeMenu = (
    event: React.MouseEvent<HTMLElement>,
  ) => {
    setAnchorElAdministrative(event.currentTarget);
  };

  const handleOpenOperationalMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElOperational(event.currentTarget);
  };

  const handleCloseSubMenu = () => {
    setAnchorElAdministrative(null);
    setAnchorElOperational(null);
  };

  const handleLogout = () => {
    if (token) {
      clearVolunteer();
      navigate('volunteer-login');
    } else {
      clearUser();
      navigate('/login');
    }
  };

  return (
    <AppBar position="static" sx={{ padding: 1 }}>
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button color="inherit" onClick={() => navigate('/')}>
            Accueil
          </Button>
          {token ? (
            <>
              <Button
                color="inherit"
                onClick={() => navigate('/reservations-list')}
              >
                Réservations
              </Button>
              <Button color="inherit" onClick={() => navigate('/stocks-list')}>
                Stocks
              </Button>
              <Button color="inherit" onClick={() => navigate('/open-sale')}>
                Enregistrer une vente
              </Button>
              <Button color="inherit" onClick={handleLogout}>
                Se déconnecter
              </Button>
            </>
          ) : authenticatedUser ? (
            <>
              <Button color="inherit" onClick={() => navigate('/account')}>
                Mon compte
              </Button>
              {userDetails?.role === 'CUSTOMER' && (
                <Button
                  color="inherit"
                  onClick={() => navigate('/reservations')}
                >
                  Mes Réservations
                </Button>
              )}
              {userDetails?.role === 'MANAGER' && (
                <>
                  <Button
                    color="inherit"
                    onClick={handleOpenGestionMenu}
                    endIcon={<ArrowDropDownIcon />}
                  >
                    Gestion
                  </Button>
                  <Menu
                    anchorEl={anchorElGestion}
                    open={Boolean(anchorElGestion)}
                    onClose={handleCloseGestionMenu}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'left',
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'left',
                    }}
                  >
                    <MenuItem
                      onClick={(e) => {
                        handleCloseSubMenu();
                        handleOpenAdministrativeMenu(e);
                      }}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'lightgray',
                        },
                      }}
                    >
                      Administrative
                      <ArrowRightIcon />
                    </MenuItem>
                    <Menu
                      anchorEl={anchorElAdministrative}
                      open={Boolean(anchorElAdministrative)}
                      onClose={handleCloseSubMenu}
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                      }}
                    >
                      <MenuItem
                        onClick={() => {
                          navigate('/manager/configuration');
                          handleCloseGestionMenu();
                        }}
                      >
                        Configuration
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          navigate('/account/create');
                          handleCloseGestionMenu();
                        }}
                      >
                        Inscription de gestionnaire/producteur
                      </MenuItem>
                    </Menu>

                    <MenuItem
                      onClick={(e) => {
                        handleCloseSubMenu();
                        handleOpenOperationalMenu(e);
                      }}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'lightgray',
                        },
                      }}
                    >
                      Opérationnelle
                      <ArrowRightIcon />
                    </MenuItem>
                    <Menu
                      anchorEl={anchorElOperational}
                      open={Boolean(anchorElOperational)}
                      onClose={handleCloseSubMenu}
                      anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                      }}
                    >
                      <MenuItem
                        onClick={() => {
                          navigate('/reservations-list');
                          handleCloseGestionMenu();
                        }}
                      >
                        Réservations
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          navigate('/manager/batches');
                          handleCloseGestionMenu();
                        }}
                      >
                        Lots
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          navigate('/stocks-list');
                          handleCloseGestionMenu();
                        }}
                      >
                        Stocks
                      </MenuItem>
                      <MenuItem
                        onClick={() => {
                          navigate('/open-sale');
                          handleCloseGestionMenu();
                        }}
                      >
                        Enregistrer une vente
                      </MenuItem>
                    </Menu>
                  </Menu>
                  <Button
                    color="inherit"
                    onClick={() => navigate('manager/dashboard')}
                  >
                    Tableau de bord
                  </Button>
                </>
              )}
              {userDetails?.role === 'PRODUCER' && (
                <>
                  <Button
                    color="inherit"
                    onClick={() => navigate('/producer/my-batch')}
                  >
                    Mes lots
                  </Button>
                  <Button
                    color="inherit"
                    onClick={() => navigate('/producer/add-batch')}
                  >
                    Proposer lot
                  </Button>
                </>
              )}
              <Button color="inherit" onClick={handleLogout}>
                Se déconnecter
              </Button>
            </>
          ) : (
            <>
              <Button color="inherit" onClick={() => navigate('/login')}>
                Se connecter
              </Button>
              <Button color="inherit" onClick={() => navigate('/register')}>
                S'inscrire
              </Button>
            </>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {location.pathname === '/' && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton onClick={() => setSearchExpanded((prev) => !prev)}>
                <SearchIcon sx={{ color: 'white', fontSize: 35 }} />
              </IconButton>
              <TextField
                variant="outlined"
                size="small"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchQuery(value);
                }}
                sx={{
                  width: searchExpanded ? '200px' : '0px',
                  overflow: 'hidden',
                  ml: searchExpanded ? 1 : 0,
                  transition: 'width 0.3s ease',
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { borderColor: 'white' },
                    '&:hover fieldset': { borderColor: 'white' },
                    '&.Mui-focused fieldset': { borderColor: 'white' },
                  },
                  '& .MuiInputBase-input::placeholder': {
                    color: '#ccc',
                    opacity: 1,
                  },
                }}
              />
            </Box>
          )}
          {userDetails?.role === 'CUSTOMER' && (
            <Button color="inherit" onClick={() => navigate('/cart')}>
              <Badge badgeContent={totalItems} color="error">
                <ShoppingCartCheckoutIcon sx={{ fontSize: 35 }} />
              </Badge>
            </Button>
          )}
          {userDetails?.role === 'PRODUCER' && (
            <Button
              color="inherit"
              onClick={(e) => openPopover(e.currentTarget)}
            >
              <Badge
                badgeContent={getUnreadNotificationsCount()}
                color="error"
              ></Badge>
              <NotificationsIcon sx={{ fontSize: 35 }} />
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;
