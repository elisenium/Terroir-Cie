import { createContext, useState, ReactNode } from 'react';
import { SearchContextType } from '../types';

const defaultSearchContext: SearchContextType = {
  searchQuery: '',
  setSearchQuery: () => {},
};

const SearchContext = createContext<SearchContextType>(defaultSearchContext);

const SearchContextProvider = ({ children }: { children: ReactNode }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <SearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      {children}
    </SearchContext.Provider>
  );
};

export { SearchContext, SearchContextProvider };
