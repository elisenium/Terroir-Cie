import { createContext, useState, ReactNode, useEffect } from 'react';
import {
  MaybeAuthenticatedUser,
  UserContextType,
  User,
  UserDetails,
  UserLogin,
  Manager,
  Producer,
  ManagerCreation,
  ProducerCreation,
} from '../types';
import {
  registerUser as registerUserService,
  loginUser as loginUserService,
} from '../services/authService';
import {
  fetchUserDetails as fetchUserDetailsService,
  changePassword as changePasswordService,
} from '../services/userService';
import {
  registerManager as registerManagerService,
  registerProducer as registerProducerService,
} from '../services/managerService';
import {
  clearAuthenticatedUser,
  storeAuthenticatedUser,
  getAuthenticatedUser,
} from '../utils/session';
import Loader from '../components/common/Loader';

const defaultUserContext: UserContextType = {
  authenticatedUser: undefined,
  registerUser: async () => {},
  registerManager: async () => {},
  registerProducer: async () => {},
  loginUser: async () => {},
  clearUser: () => {},
  userDetails: null,
  changePassword: async () => {},
};

const UserContext = createContext<UserContextType>(defaultUserContext);

const UserContextProvider = ({ children }: { children: ReactNode }) => {
  const [authenticatedUser, setAuthenticatedUser] =
    useState<MaybeAuthenticatedUser>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [userDetails, setUserDetails] = useState<
    UserDetails | Producer | Manager | null
  >(null);

  useEffect(() => {
    const user = getAuthenticatedUser();
    if (user) {
      setAuthenticatedUser(user);
      const fetchDetails = async () => {
        try {
          const data = await fetchUserDetailsService();
          if (data.role === 'PRODUCER') {
            setUserDetails(data as Producer);
          }
          if (data.role === 'MANAGER') {
            setUserDetails(data as Manager);
          }
          if (data.role === 'CUSTOMER') {
            setUserDetails(data as User);
          }
        } catch (error) {
          console.error(
            'Erreur lors de la récupération des informations utilisateur :',
            error,
          );
        }
      };

      fetchDetails();
    }
    setIsLoading(false);
  }, []);

  const registerUser = async (newUser: User) => {
    try {
      const createdUser = await registerUserService(newUser);
      console.log('createdUser: ', createdUser);
    } catch (err) {
      console.error('registerUser::error: ', err);
      throw err;
    }
  };

  const registerManager = async (newManager: ManagerCreation) => {
    if (!authenticatedUser?.token) {
      throw new Error('Utilisateur non authentifié.');
    }

    try {
      const createdManager = await registerManagerService(
        authenticatedUser.token,
        newManager,
      );
      console.log('createdManager: ', createdManager);
      return createdManager;
    } catch (err) {
      console.error('registerManager::error: ', err);
      throw err;
    }
  };

  const registerProducer = async (newProducer: ProducerCreation) => {
    if (!authenticatedUser?.token) {
      throw new Error('Utilisateur non authentifié.');
    }

    try {
      const createdProducer = await registerProducerService(
        authenticatedUser.token,
        newProducer,
      );
      console.log('createdProducer: ', createdProducer);
      return createdProducer;
    } catch (err) {
      console.error('registerProducer::error: ', err);
      throw err;
    }
  };

  const loginUser = async (user: UserLogin, rememberMe: boolean) => {
    if (!user || !user.email || !user.password) {
      throw new Error('Les champs email et password sont requis.');
    }
    try {
      const authenticatedUser = await loginUserService(user);

      storeAuthenticatedUser(authenticatedUser, rememberMe);

      setAuthenticatedUser(authenticatedUser);

      const response = await fetchUserDetailsService();
      /* console.log(
        'Token utilisé pour fetchUserDetailsService:',
        authenticatedUser.token,
      ); */
      if (response.role === 'PRODUCER') {
        setUserDetails(response as Producer);
        console.log('Producer details:', response);
      }
      if (response.role === 'CUSTOMER') {
        setUserDetails(response as User);
        console.log('User details:', response);
      } else if (response.role === 'MANAGER') {
        setUserDetails(response as Manager);
        console.log('Manager details:', response);
      }
    } catch (err) {
      console.error('loginUser::error: ', err);
      if (
        err instanceof Error &&
        (err as { response?: { status: number } }).response?.status === 401
      ) {
        clearUser();
      }
      throw err;
    }
  };

  const changePassword = async (
    oldPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => {
    if (!authenticatedUser) {
      throw new Error('Utilisateur non authentifié.');
    }

    try {
      await changePasswordService(
        authenticatedUser.token,
        oldPassword,
        newPassword,
        confirmPassword,
      );
      console.log('Mot de passe modifié avec succès');
    } catch (err) {
      console.error('changePassword::error: ', err);
      throw err;
    }
  };

  const clearUser = () => {
    clearAuthenticatedUser();
    setAuthenticatedUser(undefined);
    setUserDetails(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
  };

  const myContext: UserContextType = {
    authenticatedUser,
    registerUser,
    registerManager,
    registerProducer,
    loginUser,
    clearUser,
    userDetails,
    changePassword,
  };

  if (isLoading) {
    return <Loader text="Chargement..." />;
  }

  return (
    <UserContext.Provider value={myContext}>{children}</UserContext.Provider>
  );
};

export { UserContext, UserContextProvider };
