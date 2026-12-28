import React from 'react';
import ReactDOM from 'react-dom/client';

import './index.css';
import App from './App';
import { detectAiAssistantSource } from './utils/analytics';

detectAiAssistantSource();

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Report web vitals in development only to avoid shipping an unused chunk in production
if (process.env.NODE_ENV === 'development') {
  import('./reportWebVitals').then(({ default: reportWebVitals }) => {
    reportWebVitals();
  });
}
