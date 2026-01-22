export interface Country {
  id: string;
  name: string;
  code: string;
  locale: string;
}

export interface UserData {
  fullName: string;
  countryId: string;
  address: string;
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface FormState {
  data: UserData;
  errors: ValidationErrors;
  isSubmitting: boolean;
  isSaving: boolean;
}

export interface OrderData {
  orderId: string;
  orderNumber: string;
  status: 'processing' | 'confirmed' | 'error';
  user: {
    fullName: string;
  };
  shipping: {
    address: string;
    country: string;
  };
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  estimatedDelivery: string;
  trackingNumber?: string;
}

export interface CaptchaVerificationResponse {
  valid: boolean;
  token?: string;
}

export interface OrderConfirmationRequest {
  captchaToken: string;
}