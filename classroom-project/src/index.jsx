import React, { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import {Toaster} from 'react-hot-toast';
import { store } from './Components/Store/Store';
import { Provider } from 'react-redux';
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
 <StrictMode>
    <BrowserRouter>
    <Provider store={store}>
    <App />
    </Provider>
    <Toaster/>
    </BrowserRouter>
  </StrictMode>
);
