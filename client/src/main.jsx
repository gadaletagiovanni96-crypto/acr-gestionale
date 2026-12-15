import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './auth.jsx';
import App from './App.jsx';
import Risveglio from './components/Risveglio.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <Risveglio>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </Risveglio>
);
