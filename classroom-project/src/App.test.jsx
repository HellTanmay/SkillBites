import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App';
import { store } from './Components/Store/Store';

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ success: false }, { status: 401 })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); });

test('renders the access denied page', () => {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/denied']}>
        <App />
      </MemoryRouter>
    </Provider>
  );
  expect(screen.getByRole('heading', { name: 'Access Denied!' })).toBeInTheDocument();
});

function CurrentLocation() {
  return <output>{useLocation().pathname}</output>;
}

test('redirects signed-out visitors from the course list to login', async () => {
  localStorage.setItem('role', 'Student');
  localStorage.setItem('isLoggedIn', 'true');
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/course']}>
        <CurrentLocation />
        <App />
      </MemoryRouter>
    </Provider>
  );
  expect(await screen.findByText('/login')).toBeInTheDocument();
});
