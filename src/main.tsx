import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import './index.css';

async function bootstrap() {
  if (
    import.meta.env.VITE_USE_MOCK === 'true' ||
    (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== 'false')
  ) {
    const [
      { registerPropertyMockAdapter },
      { registerLandlordAppointmentsMockAdapter },
      { registerLandlordDebtMockAdapter },
      { registerRoomsDiscoveryMockAdapter },
    ] = await Promise.all([
      import('@/features/properties/api/propertyMockHandler'),
      import('@/features/landlord-appointments/api/landlordAppointmentsMockHandler'),
      import('@/features/landlord-debt-ledger/api/landlordDebtMockHandler'),
      import('@/features/rooms/api/roomsDiscoveryMockHandler'),
    ]);
    registerPropertyMockAdapter();
    registerLandlordAppointmentsMockAdapter();
    registerLandlordDebtMockAdapter();
    registerRoomsDiscoveryMockAdapter();
  }

  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Failed to find the root element');
  }

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
