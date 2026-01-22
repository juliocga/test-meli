import type { Country, UserData, OrderData, CaptchaVerificationResponse } from '../types/index';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const USER_TOKEN = import.meta.env.VITE_USER_TOKEN || 'demo-user-token-123456';

class ApiService {
  private async fetchWithTimeout(
    url: string, 
    options: RequestInit = {}, 
    timeout = 5000
  ) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${USER_TOKEN}`,
          ...options.headers,
        },
      });
      
      clearTimeout(id);
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Unauthorized - Invalid token');
          throw new Error('Unauthorized');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  }

  async getCountries(): Promise<Country[]> {
    try {
      return await this.fetchWithTimeout(`${API_BASE_URL}/meli-countries`);
    } catch (error) {
      console.error('Error fetching countries:', error);
      throw new Error('Failed to load countries');
    }
  }

  async getUserData(): Promise<UserData | null> {
    try {
      return await this.fetchWithTimeout(`${API_BASE_URL}/meli-users/me`);
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  }

  async saveUserData(data: UserData): Promise<boolean> {
    try {
      await this.fetchWithTimeout(`${API_BASE_URL}/meli-users/me`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return true;
    } catch (error) {
      console.error('Error saving user data:', error);
      return false;
    }
  }

  async verifyCaptcha(token: string): Promise<CaptchaVerificationResponse> {
    try {
      const result = await this.fetchWithTimeout(`${API_BASE_URL}/captcha/verify`, {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      return result;
    } catch (error) {
      console.error('Error verifying captcha:', error);
      return { valid: false };
    }
  }

  async confirmOrder(captchaToken: string): Promise<OrderData> {
    try {
      return await this.fetchWithTimeout(`${API_BASE_URL}/orders/confirm`, {
        method: 'POST',
        body: JSON.stringify({ captchaToken }),
      });
    } catch (error) {
      console.error('Error confirming order:', error);
      throw error;
    }
  }
}

export const api = new ApiService();