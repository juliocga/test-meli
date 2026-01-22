/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api } from '@services/api';

describe('API Service', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getCountries', () => {
    it('debería obtener la lista de países', async () => {
      const mockCountries = [
        { id: 'AR', name: 'Argentina', code: 'AR', locale: 'es-AR' },
        { id: 'BR', name: 'Brasil', code: 'BR', locale: 'pt-BR' },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCountries,
      });

      const countries = await api.getCountries();
      
      expect(countries).toEqual(mockCountries);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/meli-countries'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': expect.stringMatching(/^Bearer .+/),
          }),
        })
      );
    });
  });

  describe('getUserData', () => {
    it('debería obtener datos del usuario con token del .env', async () => {
      const mockUser = {
        fullName: 'Juan Pérez',
        countryId: 'AR',
        address: 'Av. Corrientes 1234',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });

      const userData = await api.getUserData();
      
      expect(userData).toEqual(mockUser);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/meli-users/me'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': expect.stringMatching(/^Bearer .+/),
          }),
        })
      );
    });

    it('debería retornar null en caso de error', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      const userData = await api.getUserData();
      
      expect(userData).toBeNull();
    });

    it('debería manejar 401 Unauthorized', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 401,
      });

      const userData = await api.getUserData();
      
      expect(userData).toBeNull();
    });
  });

  describe('saveUserData', () => {
    it('debería guardar datos del usuario con token', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

      const userData = {
        fullName: 'María García',
        countryId: 'MX',
        address: 'Reforma 123',
      };

      const result = await api.saveUserData(userData);
      
      expect(result).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/meli-users/me'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(userData),
          headers: expect.objectContaining({
            'Authorization': expect.stringMatching(/^Bearer .+/),
          }),
        })
      );
    });

    it('debería retornar false en caso de error', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Save failed'));

      const result = await api.saveUserData({
        fullName: 'Test',
        countryId: 'AR',
        address: 'Test',
      });
      
      expect(result).toBe(false);
    });
  });

  describe('verifyCaptcha', () => {
    it('debería verificar el captcha correctamente', async () => {
      const mockResponse = {
        valid: true,
        token: 'captcha-token-123',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await api.verifyCaptcha('captcha-token-123');
      
      expect(result.valid).toBe(true);
      expect(result.token).toBe('captcha-token-123');
    });
  });

  describe('confirmOrder', () => {
    it('debería confirmar la orden con token de autenticación', async () => {
      const mockOrder = {
        orderId: 'ORD-123',
        orderNumber: '#ML456789',
        status: 'confirmed',
        user: { fullName: 'Juan Pérez' },
        shipping: {
          address: 'Av. Corrientes 1234',
          country: 'Argentina',
        },
        items: [
          { id: '1', name: 'iPhone 15', quantity: 1, price: 1299.99 },
        ],
        total: 1299.99,
        estimatedDelivery: '25-29 Enero 2026',
        trackingNumber: 'ML123456',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrder,
      });

      const order = await api.confirmOrder('captcha-token-123');
      
      expect(order.orderNumber).toBe('#ML456789');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/orders/confirm'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ captchaToken: 'captcha-token-123' }),
          headers: expect.objectContaining({
            'Authorization': expect.stringMatching(/^Bearer .+/),
          }),
        })
      );
    });
  });
});