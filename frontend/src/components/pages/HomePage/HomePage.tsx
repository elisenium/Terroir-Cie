import {
  Box,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Grid,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent,
} from '@mui/material';
import {
  ArrowBackIos,
  ArrowForwardIos,
  Remove,
  Add,
  AddShoppingCart,
} from '@mui/icons-material';
import { useState, useEffect, useRef, useCallback, useContext } from 'react';
import {
  fetchStocks,
  fetchStockByBatchId,
} from '../../../services/stockService';
import { fetchBatches } from '../../../services/batchService';
import { fetchProductTypes } from '../../../services/productService';
import { Batch, ProductType, CartContextType, Stock } from '../../../types';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserContext } from '../../../contexts/UserContext';
import { CartContext } from '../../../contexts/CartContext';
import { SearchContext } from '../../../contexts/SearchContext';
import { normalizeSearch } from '../../../utils/utils';
import Loader from '../../common/Loader';

const HomePage = () => {
  const { userDetails, authenticatedUser } = useContext(UserContext);
  const navigate = useNavigate();

  const location = useLocation();
  const { searchQuery, setSearchQuery } = useContext(SearchContext);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const search = queryParams.get('search') || '';
    setSearchQuery(search);
  }, [location.search, setSearchQuery]);

  const [batches, setBatches] = useState<Batch[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [selectedType, setSelectedType] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 5;

  const [reservations, setReservations] = useState<{
    [batchId: number]: number;
  }>({});
  const [stockMap, setStockMap] = useState<{ [key: number]: Stock }>({});
  const { addToCart, cart }: CartContextType = useContext(CartContext);

  const [scrollPausedTimeout, setScrollPausedTimeout] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);
  const autoScrollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const filteredAndSortedBatches = batches
    .filter((batch) => {
      const matchesType =
        selectedType === 'all' ||
        batch.product.type.productTypeId === selectedType;
      const matchesSearch = normalizeSearch(batch.product.name).includes(
        normalizeSearch(searchQuery),
      );
      const isAccepted = batch.status === 'ACCEPTED';
      const hasStock = stockMap[batch.batchId]?.availableQuantity > 0;
      const hasDeliveryDate = !!batch.deliveryDate;

      return (
        matchesType &&
        matchesSearch &&
        isAccepted &&
        hasStock &&
        hasDeliveryDate
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.deliveryDate || 0).getTime();
      const dateB = new Date(b.deliveryDate || 0).getTime();
      return dateB - dateA;
    });

  const stopAutoScroll = useCallback(() => {
    if (autoScrollRef.current) {
      clearInterval(autoScrollRef.current);
      autoScrollRef.current = null;
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    stopAutoScroll();
    autoScrollRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const newIndex = prevIndex + itemsPerPage;
        return newIndex >= filteredAndSortedBatches.length ? 0 : newIndex;
      });
    }, 3000);
  }, [filteredAndSortedBatches.length, itemsPerPage, stopAutoScroll]);

  const pauseAutoScroll = (delay: number = 15000) => {
    stopAutoScroll();
    if (scrollPausedTimeout) clearTimeout(scrollPausedTimeout);
    const timeout = setTimeout(() => {
      startAutoScroll();
    }, delay);
    setScrollPausedTimeout(timeout);
  };

  const handleReserveClick = (batch: Batch) => {
    if (!authenticatedUser) {
      navigate('/login');
      return;
    }
    setReservations((prev) => ({ ...prev, [batch.batchId]: 1 }));
  };

  const getCartQuantity = (batchId: number): number => {
    const cartItem = cart.find((item) => item.batch.batchId === batchId);
    return cartItem ? cartItem.quantity : 0;
  };

  const handleQuantityChange = async (batch: Batch, delta: number) => {
    const stock = await fetchStockByBatchId(batch.batchId);
    const availableStock = stock[0]?.availableQuantity || 0;
    const cartQuantity = getCartQuantity(batch.batchId);

    setReservations((prev) => {
      const currentQuantity = prev[batch.batchId] || 0;

      const newQuantity = Math.min(
        currentQuantity + delta,
        availableStock - cartQuantity,
      );

      return { ...prev, [batch.batchId]: Math.max(newQuantity, 0) };
    });
  };

  const isAddDisabled = (batch: Batch): boolean => {
    const reservedQuantity = reservations[batch.batchId] || 0;
    const cartQuantity = getCartQuantity(batch.batchId);
    const availableStock = stockMap[batch.batchId]?.availableQuantity || 0;

    return reservedQuantity + cartQuantity >= availableStock;
  };

  const isReserveDisabled = (batch: Batch): boolean => {
    const reservedQuantity = reservations[batch.batchId] || 0;
    const cartQuantity = getCartQuantity(batch.batchId);
    const availableStock = stockMap[batch.batchId]?.availableQuantity || 0;

    return reservedQuantity + cartQuantity >= availableStock;
  };

  const handleConfirmQuantity = (batch: Batch) => {
    const quantity = reservations[batch.batchId];
    if (quantity > 0) {
      const availableQuantity = stockMap[batch.batchId]?.availableQuantity || 0;
      addToCart(batch, quantity, availableQuantity);
      setReservations((prev) => ({ ...prev, [batch.batchId]: 0 }));
    }
  };

  useEffect(() => {
    const getBatches = async () => {
      try {
        const data = await fetchBatches();
        const stocks = await fetchStocks();

        const stockMap = stocks.reduce(
          (acc, stock) => {
            acc[stock.batch.batchId] = stock;
            return acc;
          },
          {} as { [key: number]: Stock },
        );

        const filteredData = data.filter(
          (batch) => stockMap[batch.batchId]?.availableQuantity > 0,
        );

        setBatches(filteredData);
        setStockMap(stockMap);
      } catch (error) {
        console.error('Error fetching batches:', error);
      } finally {
        setLoading(false); // ici !
      }
    };

    getBatches();
  }, []);

  useEffect(() => {
    const getProductTypes = async () => {
      try {
        const data = await fetchProductTypes();
        const withoutAutre = data.filter((type) => type.label !== 'Autre');
        const sorted = withoutAutre.sort((a, b) =>
          a.label.localeCompare(b.label, 'fr', { sensitivity: 'base' }),
        );
        const finalSorted = [
          ...sorted,
          ...data.filter((t) => t.label === 'Autre'),
        ];

        setProductTypes(finalSorted);
      } catch (error) {
        console.error(
          'Erreur lors de la récupération des types de produits:',
          error,
        );
      }
    };

    getProductTypes();
  }, []);

  useEffect(() => {
    startAutoScroll();
    return () => stopAutoScroll();
  }, [batches, selectedType, startAutoScroll, stopAutoScroll]);

  const handlePrev = () => {
    pauseAutoScroll();
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex - itemsPerPage;
      return newIndex < 0
        ? Math.max(
            0,
            filteredAndSortedBatches.length -
              (filteredAndSortedBatches.length % itemsPerPage || itemsPerPage),
          )
        : newIndex;
    });
  };

  const handleNext = () => {
    pauseAutoScroll();
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex + itemsPerPage;
      return newIndex >= filteredAndSortedBatches.length ? 0 : newIndex;
    });
  };

  const handleFilterChange = (event: SelectChangeEvent<number | 'all'>) => {
    setSelectedType(event.target.value as number | 'all');
    setCurrentIndex(0);
  };

  const visibleBatches = filteredAndSortedBatches.slice(
    currentIndex,
    currentIndex + itemsPerPage,
  );

  const totalPages = Math.ceil(filteredAndSortedBatches.length / itemsPerPage);
  const currentPage = Math.floor(currentIndex / itemsPerPage);

  if (loading) return <Loader />;

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" sx={{ marginBottom: 3, textAlign: 'center' }}>
        Du champ à votre panier !
      </Typography>
      <Typography
        variant="body1"
        sx={{ marginTop: 3, marginBottom: 3, textAlign: 'center' }}
      >
        Réservez aujourd’hui, récupérez en toute simplicité dans notre magasin
      </Typography>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          mb: 2,
          mr: 2,
        }}
      >
        <FormControl
          size="small"
          sx={{
            width: 220,
            backgroundColor: '#f9f9f9',
            borderRadius: 2,
            boxShadow: 1,
          }}
        >
          <InputLabel id="product-type-filter-label">
            Type de produit
          </InputLabel>
          <Select
            labelId="product-type-filter-label"
            value={selectedType}
            onChange={handleFilterChange}
            label="Type de produit"
          >
            <MenuItem value="all">Tous</MenuItem>
            {productTypes.map((type) => (
              <MenuItem key={type.productTypeId} value={type.productTypeId}>
                {type.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <IconButton
          onClick={handlePrev}
          disabled={filteredAndSortedBatches.length <= itemsPerPage}
          aria-label="back"
        >
          <ArrowBackIos />
        </IconButton>
        <Grid container spacing={1} justifyContent="center">
          {visibleBatches.map((batch) => (
            <Grid
              item
              xs={12}
              sm={6}
              md={4}
              lg={2.4}
              key={batch.batchId}
              onClick={() => pauseAutoScroll()}
              sx={{ padding: '4px' }}
              data-testid="carousel-item"
            >
              <Card
                sx={{
                  maxWidth: 300,
                  margin: '0 auto',
                  display: 'flex',
                  flexDirection: 'column',
                  height: 400,
                }}
              >
                <CardMedia
                  component="img"
                  image={batch.photo?.path}
                  alt={batch.product.name}
                  style={{
                    objectFit: 'contain',
                    maxHeight: '150px',
                    maxWidth: '100%',
                    margin: '0 auto',
                  }}
                />
                <CardContent
                  sx={{
                    flexGrow: 1,
                    position: 'relative',
                    paddingBottom: '36px',
                  }}
                >
                  <Typography variant="body1" component="div">
                    {batch.product.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ marginTop: 1 }}
                  >
                    {batch.product.description}
                  </Typography>
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      margin: 1,
                      textAlign: 'right',
                    }}
                  >
                    <Typography
                      variant="h5"
                      color="black"
                      sx={{ fontWeight: 'bold', lineHeight: 1 }}
                    >
                      {batch.unitPrice.toFixed(2).toString().replace('.', ',')}{' '}
                      €
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
                    >
                      / {batch.product.unit.symbol}
                    </Typography>
                  </Box>
                </CardContent>
                <CardActions sx={{ justifyContent: 'center' }}>
                  {(userDetails?.role === 'CUSTOMER' ||
                    authenticatedUser === undefined) &&
                    (reservations[batch.batchId] ? (
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Button
                          variant="contained"
                          sx={{ backgroundColor: '#3e2723' }}
                          data-testid={`minus-button-${batch.batchId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            pauseAutoScroll();
                            handleQuantityChange(batch, -1);
                          }}
                        >
                          <Remove />
                        </Button>
                        <Typography>{reservations[batch.batchId]}</Typography>
                        <Button
                          variant="contained"
                          sx={{ backgroundColor: '#3e2723' }}
                          data-testid={`plus-button-${batch.batchId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            pauseAutoScroll();
                            handleQuantityChange(batch, 1);
                          }}
                          disabled={isAddDisabled(batch)}
                        >
                          <Add />
                        </Button>
                        <Button
                          variant="contained"
                          color="primary"
                          data-testid={`confirm-button-${batch.batchId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            pauseAutoScroll();
                            handleConfirmQuantity(batch);
                          }}
                        >
                          <AddShoppingCart />
                        </Button>
                      </Box>
                    ) : (
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        data-testid={`reserve-button-${batch.batchId}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          pauseAutoScroll();
                          handleReserveClick(batch);
                        }}
                        disabled={isReserveDisabled(batch)}
                      >
                        Réserver
                      </Button>
                    ))}
                </CardActions>
              </Card>
            </Grid>
          ))}
          {filteredAndSortedBatches.length === 0 && (
            <Typography variant="h6" sx={{ textAlign: 'center', marginTop: 3 }}>
              Aucun produit trouvé
            </Typography>
          )}
        </Grid>
        <IconButton
          onClick={handleNext}
          disabled={filteredAndSortedBatches.length <= itemsPerPage}
          aria-label="forward"
        >
          <ArrowForwardIos />
        </IconButton>
      </Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: 2,
        }}
      >
        {Array.from({ length: totalPages }).map((_, index) => (
          <Box
            key={index}
            sx={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor:
                index === currentPage ? 'primary.main' : 'grey.400',
              marginX: 0.5,
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

export default HomePage;
