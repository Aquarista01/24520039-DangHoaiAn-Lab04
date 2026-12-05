import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import './style.css';

const root = document.getElementById('root');
const application = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
if (root.dataset.route === location.pathname && !location.search) {
  hydrateRoot(root,application);
} else {
  createRoot(root).render(application);
}
