export interface UserContextType {
  authenticatedUser: MaybeAuthenticatedUser;
  registerUser: (newUser: User) => Promise<void>;
  registerManager: (newManager: ManagerCreation) => Promise<void>;
  registerProducer: (newProducer: ProducerCreation) => Promise<void>;
  loginUser: (user: UserLogin, rememberMe: boolean) => Promise<void>;
  changePassword: (
    oldPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<void>;
  clearUser: () => void;
  userDetails: UserDetails | Producer | Manager | null;
}

export interface SearchContextType {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
}

export interface VolunteerContextType {
  token: string | null;
  loginVolunteer: (code: string) => Promise<void>;
  clearVolunteer: () => void;
}

export interface BatchContextType {
  productTypes: ProductType[];
  units: Unit[];
  products: Product[];
  photos: Photo[];
  years: string[];
  fetchProductTypes: () => Promise<void>;
  fetchUnits: () => Promise<void>;
  fetchProducts: () => Promise<void>;
  fetchPhotos: () => Promise<void>;
  batches: Batch[];
  fetchBatchData: () => Promise<void>;
  fetchOnlyBatches: () => Promise<void>;
  fetchYears: () => Promise<void>;
  addUnitToContext: (newUnit: Unit) => void;
  createProductType: (productType: ProductType) => void;
  updateProductType: (oldLabel: string, newLabel: string) => void;
  delistBatchByBatchId: (batchId: number) => Promise<void>;
}

export interface StockContextType {
  stocks: Stock[];
  fetchStocksByBatch: (batchId: number) => Promise<Stock[]>;
  fetchAllStocks: () => Promise<Stock[]>;
  updateStockQuantityByBatch: (
    batchId: number,
    newQuantity: number,
  ) => Promise<void>;
}

export interface ProductContextType {
  productTypes: ProductType[];
  products: Product[];
  fetchProductData: () => Promise<void>;
}

export interface ReservationContextType {
  reservations: Reservation[] | null;
  loading: boolean;
  error: string | null;
  refreshReservations: () => Promise<void>;
  updateStatus: (
    reservationNum: number,
    newStatus: 'CANCELLED' | 'RETRIEVED' | 'ABANDONED',
    token: string,
  ) => Promise<void>;
  loadReservationDetails: (
    reservationNum: number,
  ) => Promise<ReservationLine[] | null>;
  loadAllReservations: () => Promise<void>;
}

export interface NotificationContextType {
  notifications: Notification[] | null;
  fetchNotifications: () => Promise<void>;
  addNotification: (batchId: number, reason: string | null) => Promise<void>;
  selectedNotifications: number[];
  updateNotification: (
    notificationNum: number,
    newStatus: 'READ',
    token: string,
  ) => Promise<void>;
  isPopoverOpen: boolean;
  anchorEl: HTMLElement | null;
  openPopover: (anchor: HTMLElement) => void;
  closePopover: () => void;
  getUnreadNotificationsCount: () => number;
}

export interface CartItem {
  batch: Batch;
  quantity: number;
  availableQuantity: number;
}

export interface CartContextType {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  addToCart: (
    batch: Batch,
    quantity: number,
    availableQuantity: number,
  ) => void;
  updateQuantity: (batchId: number, quantity: number) => void;
  removeFromCart: (batchId: number) => void;
  getTotalItems: () => number;
  isMaxQuantityReached: (batchId: number) => boolean;
}

export interface Address {
  street: string;
  number: string;
  poBox?: string;
  postalCode: string;
  municipality: string;
  country: string;
}

export interface User {
  userId?: number;
  gender: string;
  lastName: string;
  firstName: string;
  address: Address;
  phone: string;
  email: string;
  password: string;
  role: string;
  registrationDate: string;
}

export interface UserDetails {
  userId?: number;
  gender: string;
  lastName: string;
  firstName: string;
  address: Address;
  phone: string;
  email: string;
  role: string;
  registrationDate: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface AuthenticatedUser {
  id: number;
  email: string;
  token: string;
  rememberMe: boolean;
}

export interface Manager extends UserDetails {
  createdBy?: UserDetails;
}
export interface ManagerCreation extends User {
  createdBy?: UserDetails;
}

export interface Producer extends UserDetails {
  companyName: string;
}

export interface ProducerCreation extends User {
  companyName: string;
}

export type MaybeAuthenticatedUser = AuthenticatedUser | undefined;

export interface Product {
  productId?: number;
  name: string;
  type: ProductType;
  description: string;
  unit: Unit;
}

export interface Photo {
  photoId?: number;
  path?: string;
  description?: string;
}

export interface Unit {
  unitId?: number;
  label: string;
  symbol: string;
}

export interface ProductType {
  productTypeId?: number;
  label: string;
}

export interface NewBatch {
  productName: string;
  productDescription: string;
  productType: number;
  producerId: number;
  productUnit: number;
  unitPrice: number;
  availabilityDate: string;
  quantity: number;
  image?: File;
  photoId?: number;
}

export interface Batch {
  batchId: number;
  product: Product;
  producer: Producer;
  producerDetails?: UserDetails | Producer | null;
  status: string;
  unitPrice: number;
  proposalDate: string;
  availabilityDate: string;
  deliveryDate?: string | null;
  manager?: Manager;
  photo: Photo;
  quantity: number;
}

export interface Reservation {
  reservationNum: number;
  customer: User;
  retrievalDate: string;
  reservationDate: string;
  status: string;
  lines?: ReservationLine[];
}

export interface ReservationLine {
  batch: Batch;
  quantity: number;
  reservation: Reservation;
}

export interface Stock {
  stockId: number;
  batch: Batch;
  availableQuantity: number;
  reservedQuantity: number;
  quantitySold: number;
  quantityWithdrawn: number;
}
export interface NewNotification {
  batchId: number;
  reason?: string;
}
export interface Notification {
  notificationId: number;
  batch: Batch;
  status: string;
  refusalReason?: string;
}

export interface OpenSaleItem {
  batch: Batch;
  quantity: number;
}

export interface OpenSaleContextType {
  sales: OpenSaleItem[];
  addSale: (batch: Batch, quantity: number) => void;
  updateQuantity: (batchId: number, quantity: number) => void;
  removeSale: (batchId: number) => void;
  confirmSales: () => Promise<void>;
  fetchBatchesOrderedByProductName: () => Promise<void>;
  batches: Batch[];
}
