
import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';

// Apply saved theme on load
if (localStorage.getItem("theme") === "dark") {
  document.documentElement.classList.add("dark");
}
// Force redirect to #/ for GitHub Pages
if (!window.location.hash) {
  window.location.replace(window.location.href + "#/");
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
      <ToastContainer position="top-right" autoClose={3000} />
    </HashRouter>
  </React.StrictMode>
);
