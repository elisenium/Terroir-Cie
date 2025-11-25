import { createContext, useState, ReactNode } from 'react';
import { VolunteerContextType } from '../types';

const defaultVolunteerContext: VolunteerContextType = {
  token: null,
  loginVolunteer: async () => {},
  clearVolunteer: () => {},
};

const VolunteerContext = createContext<VolunteerContextType>(
  defaultVolunteerContext,
);

const VolunteerContextProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('VolunteerToken'),
  );

  const loginVolunteer = async (code: string): Promise<void> => {
    try {
      const response = await fetch('/api/auths/volunteer-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(code.trim()),
      });

      if (!response.ok) {
        throw new Error('Code invalide');
      }

      const token = await response.text();
      setToken(token);
      localStorage.setItem('VolunteerToken', token);
    } catch (err) {
      console.error('loginVolunteer::error: ', err);
      throw err;
    }
  };

  const clearVolunteer = () => {
    setToken(null);
    localStorage.removeItem('VolunteerToken');
  };

  const contextValue: VolunteerContextType = {
    token,
    loginVolunteer,
    clearVolunteer,
  };

  return (
    <VolunteerContext.Provider value={contextValue}>
      {children}
    </VolunteerContext.Provider>
  );
};

export { VolunteerContext, VolunteerContextProvider };
