import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { FirebaseErrorBoundary } from './ui/FirebaseErrorBoundary.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  window.location.protocol !== 'file:' &&
  'serviceWorker' in navigator
) {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Abaikan secara senyap pada lingkungan tanpa service worker (mis. sandbox tertentu)
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FirebaseErrorBoundary>
      <App />
    </FirebaseErrorBoundary>
  </StrictMode>
);
