import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
  useTheme,
} from '@mui/material';
import { BarChart } from '@mui/x-charts';
import { ProductContext } from '../../../contexts/ProductContext';
import { useContext, useState } from 'react';
import { BatchContext } from '../../../contexts/BatchContext';
import { StockContext } from '../../../contexts/StockContext';

const DashboardPage = () => {
  const theme = useTheme();
  const { products } = useContext(ProductContext);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const { years } = useContext(BatchContext);
  const [selectedYear, setSelectedYear] = useState<string>('');
  const { fetchAllStocks } = useContext(StockContext);
  const [chartData, setChartData] = useState<
    { month: string; received: number; sold: number }[]
  >([]);
  const monthsOfYear = [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre',
  ];
  const yearsList = ['2024', '2025', '2026', '2027', '2028'];

  const handleProductChange = async (event: SelectChangeEvent<string>) => {
    const newProduct = event.target.value;
    setSelectedProduct(newProduct);

    const productName = products.find(
      (product) => product.productId?.toString() === newProduct,
    )?.name;

    if (productName && selectedYear) {
      await updateChartData(productName, selectedYear);
    }
  };

  const handleYearChange = async (event: SelectChangeEvent<string>) => {
    const newYear = event.target.value;
    setSelectedYear(newYear);

    const productName = products.find(
      (product) => product.productId?.toString() === selectedProduct,
    )?.name;

    if (selectedProduct && productName && newYear) {
      await updateChartData(productName, newYear);
    }
  };
  const selectedProductUnit =
    products.find(
      (product) => product.productId?.toString() === selectedProduct,
    )?.unit?.symbol || '';

  const selectedProductName =
    products.find(
      (product) => product.productId?.toString() === selectedProduct,
    )?.name || '';

  const updateChartData = async (
    selectedProductName: string,
    selectedYear: string,
  ) => {
    if (selectedProductName) {
      try {
        const fetchedStocks = await fetchAllStocks();
        console.log('Stocks récupérés :', fetchedStocks);

        const filteredStocks = fetchedStocks.filter((stock) => {
          const productName = stock.batch.product.name;
          return (
            productName.toLowerCase().trim() ===
            selectedProductName.toLowerCase().trim()
          );
        });

        console.log('Stocks filtrés :', filteredStocks);

        if (selectedYear === 'all') {
          const stockDataByYear = filteredStocks.reduce(
            (acc, stock) => {
              const year = new Date(stock.batch.availabilityDate).getFullYear();

              if (!acc[year]) {
                acc[year] = { received: 0, sold: 0 };
              }

              acc[year].received += stock.batch.quantity || 0;
              acc[year].sold += stock.quantitySold || 0;

              return acc;
            },
            {} as Record<number, { received: number; sold: number }>,
          );

          console.log('Données regroupées par année :', stockDataByYear);

          const filledData = yearsList.map((year) => ({
            month: year,
            received: stockDataByYear[+year]?.received || 0,
            sold: stockDataByYear[+year]?.sold || 0,
          }));

          setChartData(filledData);
        } else {
          const stockDataByMonth = filteredStocks.reduce(
            (acc, stock) => {
              const stockYear = new Date(
                stock.batch.availabilityDate,
              ).getFullYear();
              if (stockYear.toString() !== selectedYear) return acc;

              const month =
                new Date(stock.batch.availabilityDate)
                  .toLocaleString('fr-FR', { month: 'long' })
                  .charAt(0)
                  .toUpperCase() +
                new Date(stock.batch.availabilityDate)
                  .toLocaleString('fr-FR', { month: 'long' })
                  .slice(1);

              if (!acc[month]) {
                acc[month] = { received: 0, sold: 0 };
              }

              acc[month].received += stock.batch.quantity || 0;
              acc[month].sold += stock.quantitySold || 0;

              return acc;
            },
            {} as Record<string, { received: number; sold: number }>,
          );

          console.log('Données regroupées par mois :', stockDataByMonth);

          const formattedData = monthsOfYear.map((month) => ({
            month,
            received: stockDataByMonth[month]?.received || 0,
            sold: stockDataByMonth[month]?.sold || 0,
          }));

          setChartData(formattedData);
        }
      } catch (error) {
        console.error(
          'Erreur lors de la récupération des données de stock :',
          error,
        );
      }
    } else {
      const emptyData = monthsOfYear.map((month) => ({
        month,
        received: 0,
        sold: 0,
      }));
      setChartData(emptyData);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: 4,
      }}
    >
      <Typography variant="h4" component="h4" gutterBottom>
        Tableau de bord
      </Typography>
      <Typography variant="h6" gutterBottom>
        Evolution des ventes
      </Typography>
      <FormControl fullWidth sx={{ marginBottom: 3 }}>
        <InputLabel id="product-select-label">Produit</InputLabel>
        <Select
          labelId="product-select-label"
          value={selectedProduct}
          onChange={handleProductChange}
          label="Produit"
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 200,
                overflowY: 'auto',
              },
            },
          }}
        >
          {products
            .slice()
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((product) => (
              <MenuItem
                key={product.productId ?? 'unknown'}
                value={(product.productId ?? '').toString()}
              >
                {product.name}
              </MenuItem>
            ))}
        </Select>
      </FormControl>

      <FormControl fullWidth sx={{ marginBottom: 3 }}>
        <InputLabel id="year-select-label">Année</InputLabel>
        <Select
          labelId="year-select-label"
          value={selectedYear}
          onChange={handleYearChange}
          label="Année"
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 200,
                overflowY: 'auto',
              },
            },
          }}
        >
          <MenuItem value="all">Par année</MenuItem>
          {years.map((year) => (
            <MenuItem key={year} value={year}>
              {year}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Typography variant="h5" component="h4" gutterBottom>
        {selectedProductName} -{' '}
        {selectedYear === 'all' ? 'Par année' : selectedYear}
      </Typography>

      {chartData.length === 0 ? (
        <Typography variant="h6" color="textSecondary" gutterBottom>
          Veuillez sélectionner un produit et une année.
        </Typography>
      ) : (
        <BarChart
          xAxis={[
            {
              data: chartData.map((item) => item.month),
              label: selectedYear === 'all' ? 'Années' : 'Mois',
              scaleType: 'band',
            },
          ]}
          yAxis={[
            {
              label: `Unités (${selectedProductUnit})`,
            },
          ]}
          series={[
            {
              data: chartData.map((item) => item.received),
              label: `Unités (${selectedProductUnit}) reçues`,
              color: theme.palette.customColors.brown,
            },
            {
              data: chartData.map((item) => item.sold),
              label: `Unités (${selectedProductUnit}) vendues`,
              color: theme.palette.customColors.red,
            },
          ]}
          width={1000}
          height={500}
        />
      )}
    </Box>
  );
};

export default DashboardPage;
