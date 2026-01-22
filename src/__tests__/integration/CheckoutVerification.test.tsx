import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import CheckoutVerification from '@components/CheckoutVerification/CheckoutVerification';
import * as apiModule from '@services/api';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('CheckoutVerification Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    
    vi.spyOn(apiModule.api, 'getCountries').mockResolvedValue([
      { id: 'AR', name: 'Argentina', code: 'AR', locale: 'es-AR' },
      { id: 'BR', name: 'Brasil', code: 'BR', locale: 'pt-BR' },
    ]);

    vi.spyOn(apiModule.api, 'getUserData').mockResolvedValue({
      fullName: 'Juan Pérez',
      countryId: 'AR',
      address: 'Av. Corrientes 1234',
    });

    vi.spyOn(apiModule.api, 'saveUserData').mockResolvedValue(true);
    
    vi.spyOn(apiModule.api, 'verifyCaptcha').mockResolvedValue({
      valid: true,
      token: 'captcha-token-123',
    });
  });

  it('debería renderizar el formulario correctamente', async () => {
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByText(/verifica tus datos/i)).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/país/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/dirección/i)).toBeInTheDocument();
  });

  it('debería cargar datos del usuario automáticamente con token del .env', async () => {
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      const nameInput = screen.getByLabelText(/nombre completo/i) as HTMLInputElement;
      expect(nameInput.value).toBe('Juan Pérez');
    });

    const addressInput = screen.getByLabelText(/dirección/i) as HTMLInputElement;
    expect(addressInput.value).toBe('Av. Corrientes 1234');
    
    expect(apiModule.api.getUserData).toHaveBeenCalledWith();
  });

  it('debería mostrar errores de validación', async () => {
    const user = userEvent.setup();
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/nombre completo/i);
    
    await user.clear(nameInput);
    await user.type(nameInput, 'Juan');
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText(/ingresa nombre y apellido/i)).toBeInTheDocument();
    });
  });

  it('debería validar campos requeridos antes de submit', async () => {
    const user = userEvent.setup();
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/nombre completo/i);
    await user.clear(nameInput);

    const checkbox = await screen.findByRole('checkbox', {}, { timeout: 2000 });
    await user.click(checkbox);

    const submitButton = screen.getByText(/continuar al pago/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/campo obligatorio/i)).toBeInTheDocument();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('debería habilitar el botón solo cuando el captcha está verificado', async () => {
    const user = userEvent.setup();
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByText(/continuar al pago/i)).toBeInTheDocument();
    });

    const submitButton = screen.getByText(/continuar al pago/i);
    expect(submitButton).toBeDisabled();

    const checkbox = await screen.findByRole('checkbox', {}, { timeout: 2000 });
    await user.click(checkbox);

    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  it('debería completar el flujo exitosamente con token del .env', async () => {
    const user = userEvent.setup();
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/nombre completo/i);
    const addressInput = screen.getByLabelText(/dirección/i);
    const countrySelect = screen.getByLabelText(/país/i);

    await user.clear(nameInput);
    await user.type(nameInput, 'María García');

    await user.clear(addressInput);
    await user.type(addressInput, 'Reforma 123');

    await user.selectOptions(countrySelect, 'BR');

    const checkbox = await screen.findByRole('checkbox', {}, { timeout: 2000 });
    await user.click(checkbox);

    const submitButton = screen.getByText(/continuar al pago/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringMatching(/\/checkout\?referrer=.*&captchaToken=captcha-token-/),
        expect.objectContaining({ replace: true })
      );
    });
    
    expect(apiModule.api.saveUserData).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: 'María García',
        address: 'Reforma 123',
        countryId: 'BR',
      })
    );
  });

  it('debería guardar automáticamente sin token', async () => {
    const user = userEvent.setup();
    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/nombre completo/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Pedro López García');

    await waitFor(
      () => {
        expect(apiModule.api.saveUserData).toHaveBeenCalled();
      },
      { timeout: 2000 }
    );
  });

  it('debería validar el captcha antes de enviar', async () => {
    const user = userEvent.setup();
    
    vi.spyOn(apiModule.api, 'verifyCaptcha').mockResolvedValue({
      valid: false,
    });

    renderWithRouter(<CheckoutVerification />);

    await waitFor(() => {
      expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    });

    const checkbox = await screen.findByRole('checkbox', {}, { timeout: 2000 });
    await user.click(checkbox);

    const submitButton = screen.getByText(/continuar al pago/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});