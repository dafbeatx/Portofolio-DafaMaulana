import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Support direct /admin URL visit alongside /#/admin
if (!window.location.hash && /\/admin\/?$/.test(window.location.pathname)) {
  const basePath = window.location.pathname.replace(/\/admin\/?$/, '/');
  window.history.replaceState(null, '', `${basePath}#/admin`);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
