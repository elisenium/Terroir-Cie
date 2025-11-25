import { ProductType, Product } from '../types';
import { getAuthenticatedUser } from '../utils/session';

export const fetchProductTypes = async (): Promise<ProductType[]> => {
  const response = await fetch('/api/products/types', {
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

  return await response.json();
};

export const fetchProducts = async (): Promise<Product[]> => {
  const response = await fetch('/api/products', {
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

  const data: Product[] = await response.json();

  return data.map((product: Product) => ({
    productId: product.productId,
    name: product.name,
    type: product.type,
    description: product.description,
    unit: product.unit,
  }));
};

export const fetchProductsByName = async (name: string): Promise<Product[]> => {
  const response = await fetch(`/api/products?name=${name}`, {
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

  return await response.json();
};

export const createProductType = async (
  productType: ProductType,
): Promise<ProductType> => {
  const response = await fetch('/api/products/types', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
    body: JSON.stringify(productType),
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la création du type de produit : ${response.status} ${response.statusText}`,
    );
  }

  return await response.json();
};

export const updateProductType = async (
  oldLabel: string,
  newLabel: string,
): Promise<ProductType> => {
  const response = await fetch(`/api/products/types?label=${oldLabel}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
    body: JSON.stringify({ label: newLabel }),
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la mise à jour du type de produit : ${response.status} ${response.statusText}`,
    );
  }

  return await response.json();
};
