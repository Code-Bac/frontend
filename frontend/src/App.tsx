import { AppProviders } from './app/providers/AppProviders';
import { AppRouterProvider } from './app/router';

export function App() {
  return (
    <AppProviders>
      <AppRouterProvider />
    </AppProviders>
  );
}

export default App;
