import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import OrderConfirmation from '@components/OrderConfirmation/OrderConfirmation';
import * as apiModule from '@services/api';

const mockNavigate = vi.fn();
let mockSearchParams = new URLSearchParams('?referrer=/cart&captchaToken=captcha-token-123');

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [mockSearchParams],
  };
});

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('OrderConfirmation Integration', () => {
  const mockOrderData = {
    orderId: 'ORD-123',
    orderNumber: '#ML456789',
    status: 'confirmed' as const,
    user: {
      fullName: 'Juan Pérez',
    },
    shipping: {
      address: 'Av. Corrientes 1234, Buenos Aires',
      country: 'Argentina',
    },
    items: [
      { id: '1', name: 'iPhone 15 Pro Max', quantity: 1, price: 1299.99 },
      { id: '2', name: 'Funda de silicona', quantity: 1, price: 49.99 },
    ],
    total: 1349.98,
    estimatedDelivery: '25-29 Enero 2026',
    trackingNumber: 'ML123456789',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams = new URLSearchParams('?referrer=/cart&captchaToken=captcha-token-123');

    vi.spyOn(apiModule.api, 'confirmOrder').mockResolvedValue(mockOrderData);
  });

  it('debería mostrar la página de confirmación con captchaToken', async () => {
    renderWithRouter(<OrderConfirmation />);

    await waitFor(() => {
      expect(screen.getByText(/pedido confirmado/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/#ML456789/i)).toBeInTheDocument();
    expect(apiModule.api.confirmOrder).toHaveBeenCalledWith('captcha-token-123');
  });

  it('debería redirigir si no hay captchaToken', async () => {
    mockSearchParams = new URLSearchParams('?referrer=/cart');

    renderWithRouter(<OrderConfirmation />);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/cart',
        expect.objectContaining({ replace: true })
      );
    });
  });

  it('debería mostrar error si falla la confirmación', async () => {
    vi.spyOn(apiModule.api, 'confirmOrder').mockRejectedValue(
      new Error('Failed to confirm')
    );

    renderWithRouter(<OrderConfirmation />);

    await waitFor(() => {
      expect(screen.getByText(/error al cargar pedido/i)).toBeInTheDocument();
    });
  });

  it('debería navegar al tracking', async () => {
    const user = userEvent.setup();
    renderWithRouter(<OrderConfirmation />);

    await waitFor(() => {
      expect(screen.getByText(/seguir pedido/i)).toBeInTheDocument();
    });

    const trackButton = screen.getByText(/seguir pedido/i);
    await user.click(trackButton);

    expect(mockNavigate).toHaveBeenCalledWith('/tracking/ML123456789');
  });
});