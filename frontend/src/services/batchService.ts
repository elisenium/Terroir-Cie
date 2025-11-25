import { Batch, Unit, NewBatch, Photo } from '../types';
import { getAuthenticatedUser } from '../utils/session';

export const fetchBatches = async (): Promise<Batch[]> => {
  const response = await fetch('/api/batches', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: getAuthenticatedUser()?.token,
      }),
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  const data: Batch[] = await response.json();

  return data.map((batch: Batch) => ({
    batchId: batch.batchId,
    product: batch.product,
    producer: batch.producer,
    status: batch.status,
    unitPrice: batch.unitPrice,
    proposalDate: batch.proposalDate,
    availabilityDate: batch.availabilityDate,
    deliveryDate: batch.deliveryDate,
    manager: batch.manager,
    photo: batch.photo,
    quantity: batch.quantity,
  }));
};

export const fetchBatchesByProducer = async (
  producerId: number,
): Promise<Batch[]> => {
  const response = await fetch(`/api/batches/producer/${producerId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: getAuthenticatedUser()?.token,
      }),
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return response.json();
};

export const fetchUnits = async (): Promise<Unit[]> => {
  const response = await fetch('/api/batches/units', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: getAuthenticatedUser()?.token,
      }),
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return await response.json();
};

export const addUnit = async (unit: Unit): Promise<Unit> => {
  const response = await fetch('/api/batches/units', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: getAuthenticatedUser()?.token,
      }),
    },
    body: JSON.stringify(unit),
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return await response.json();
};

export const addBatch = async (newBatch: NewBatch): Promise<Batch> => {
  const authenticatedUser = getAuthenticatedUser();

  if (!authenticatedUser?.token) {
    throw new Error('Utilisateur non authentifié');
  }

  const formData = new FormData();

  const batchToBeAdded = JSON.parse(JSON.stringify(newBatch));
  delete batchToBeAdded.image;

  if (newBatch.image !== undefined) {
    formData.append('image', newBatch.image);
    delete batchToBeAdded.photoId;
  }

  formData.append(
    'newBatch',
    new Blob([JSON.stringify(batchToBeAdded)], {
      type: 'application/json',
    }),
  );

  const response = await fetch('/api/batches', {
    method: 'POST',
    body: formData,
    headers: {
      Authorization: authenticatedUser.token,
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return await response.json();
};

export const fetchPhotos = async (): Promise<Photo[]> => {
  try {
    const response = await fetch('/api/batches/photos', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `${getAuthenticatedUser()?.token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des photos');
    }
    const photos = await response.json();
    return photos;
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const updatePhoto = async (
  batchId: number,
  photoId: number | null,
  image: File | null,
): Promise<Batch> => {
  const authenticatedUser = getAuthenticatedUser();

  const formData = new FormData();

  // Case 1 : Upload a new image from a computer
  if (image) {
    formData.append('image', image, image.name);
  }

  // Case 2 : Choose an existing image from the gallery
  if (photoId !== null) {
    formData.append('photoId', String(photoId));
  }

  const response = await fetch(`/api/batches/photo?batchId=${batchId}`, {
    method: 'PUT',
    body: formData,
    headers: {
      Authorization: authenticatedUser?.token
        ? `${authenticatedUser.token}`
        : '',
    },
  });

  if (!response.ok) {
    throw new Error(
      `fetch error : ${response.status} : ${response.statusText}`,
    );
  }

  return await response.json();
};

export const rejectBatch = async (batchId: number, userId: number) => {
  const response = await fetch(`/api/batches/${batchId}/reject`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
    body: JSON.stringify({
      userId,
    }),
  });

  if (!response.ok) {
    throw new Error('Erreur lors du refus du lot');
  }
};

export const acceptBatch = async (batchId: number, userId: number) => {
  const response = await fetch(`/api/batches/${batchId}/accept`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
    body: JSON.stringify({
      userId,
    }),
  });

  if (!response.ok) {
    throw new Error("Erreur lors de l'acceptation du lot");
  }
};
export const receiveBatch = async (batchId: number) => {
  const response = await fetch(`/api/batches/${batchId}/receive`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getAuthenticatedUser()?.token && {
        Authorization: `${getAuthenticatedUser()?.token}`,
      }),
    },
  });
  if (!response.ok) {
    throw new Error('Erreur lors de la réception du lot');
  }
};

export const delistBatch = async (batchId: number): Promise<void> => {
  const response = await fetch(`/api/batches/${batchId}/delist`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Erreur lors du retrait du lot : ${response.status} ${response.statusText}`,
    );
  }
};
