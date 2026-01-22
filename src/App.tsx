import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary';
import OrderConfirmation from './components/OrderConfirmation/OrderConfirmation';
import CheckoutVerification from './components/CheckoutVerification/CheckoutVerification';
import NotFound from './components/NotFound/NotFound';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route 
            path="/verify" 
            element={<CheckoutVerification />} 
          />
          <Route 
            path="/checkout" 
            element={<OrderConfirmation />} 
          />
          <Route 
            path="/" 
            element={<Navigate to="/verify" replace />} 
          />
          <Route 
            path="*" 
            element={<NotFound />} 
          />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;