import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { SearchContext, SearchContextProvider } from './SearchContext';

describe('SearchContext', () => {
  test('provides default value', () => {
    render(
      <SearchContextProvider>
        <SearchContext.Consumer>
          {({ searchQuery }) => <div>Search: {searchQuery}</div>}
        </SearchContext.Consumer>
      </SearchContextProvider>,
    );

    expect(screen.getByText('Search:')).toBeTruthy();
  });

  test('setSearchQuery updates the value', () => {
    render(
      <SearchContextProvider>
        <SearchContext.Consumer>
          {({ searchQuery, setSearchQuery }) => {
            return (
              <>
                <div>Search: {searchQuery}</div>
                <button onClick={() => setSearchQuery('pommes')}>Update</button>
              </>
            );
          }}
        </SearchContext.Consumer>
      </SearchContextProvider>,
    );

    expect(screen.getByText('Search:')).toBeTruthy();

    fireEvent.click(screen.getByText('Update'));

    expect(screen.getByText('Search: pommes')).toBeTruthy();
  });

  test('setSearchQuery handles multiple updates', () => {
    render(
      <SearchContextProvider>
        <SearchContext.Consumer>
          {({ searchQuery, setSearchQuery }) => {
            return (
              <>
                <div>Search: {searchQuery}</div>
                <button onClick={() => setSearchQuery('pommes')}>
                  Set Pommes
                </button>
                <button onClick={() => setSearchQuery('bananes')}>
                  Set Bananes
                </button>
              </>
            );
          }}
        </SearchContext.Consumer>
      </SearchContextProvider>,
    );

    expect(screen.getByText('Search:')).toBeTruthy();

    fireEvent.click(screen.getByText('Set Pommes'));
    expect(screen.getByText('Search: pommes')).toBeTruthy();

    fireEvent.click(screen.getByText('Set Bananes'));
    expect(screen.getByText('Search: bananes')).toBeTruthy();
  });
});
