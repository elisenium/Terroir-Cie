import { Stock } from '../types';
// import { getAuthenticatedUser } from '../utils/session';

export const fetchStockByBatchId = async (
  batchId: number,
): Promise<Stock[]> => {
  const response = await fetch(`/api/stocks/${batchId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return response.json();
};

export const fetchStocks = async (): Promise<Stock[]> => {
  const response = await fetch(`/api/stocks`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return response.json();
};

export const updateStockQuantity = async (
  stockId: number,
  quantityToWithdrawn: number,
): Promise<void> => {
  const response = await fetch(
    `/api/stocks/${stockId}/quantity?quantityToWithdrawn=${quantityToWithdrawn}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );

  if (!response.ok) {
    if (response.status === 409) {
      throw new Error(
        'Conflit de version détecté. Veuillez recharger les données.',
      );
    }
    throw new Error(
      `Erreur lors de la mise à jour de la quantité : ${response.status} ${response.statusText}`,
    );
  }
};

export const registerOpenSale = async (
  batchId: number,
  quantity: number,
): Promise<void> => {
  const response = await fetch(
    `/api/stocks/openSale?batchId=${batchId}&quantity=${quantity}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Batch not found');
    } else if (response.status === 400) {
      throw new Error('Invalid quantity');
    } else {
      throw new Error("Erreur lors de l'enregistrement de la vente libre");
    }
  }
};
