import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import './i18n';
import App from './App';
import { env } from './lib/env';

async function enableMocking(): Promise<void> {
  if (!__ENABLE_MOCKS__ || !env.useMocks) {
    return;
  }
  const { worker } = await import('./mocks/browser');
  await worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
    onUnhandledFrame: 'bypass',
  });
}

void enableMocking().then(() => {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
