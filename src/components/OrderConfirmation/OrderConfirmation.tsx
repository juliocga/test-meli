/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, Truck, MapPin, Loader2 } from 'lucide-react';
import { useLocale } from '@hooks/useLocale';
import { api } from '@services/api';
import { translations } from '../../locales/translations';
import type { OrderData } from '../../types/index';

const StatusBadge: React.FC<{ status: string; t: any }> = ({ status, t }) => {
  const config = status === 'confirmed' 
    ? { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle2, label: t.confirmed }
    : { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Loader2, label: t.processing };

  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${config.bg} ${config.text}`}>
      <Icon className="w-5 h-5" />
      <span className="font-semibold">{config.label}</span>
    </div>
  );
};

const OrderConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const locale = useLocale();
  const t = translations[locale];
  const [searchParams] = useSearchParams();
  
  // ✅ Obtener referrer y captchaToken de query params
  const referrer = searchParams.get('referrer') || '/';
  const captchaToken = searchParams.get('captchaToken') || '';

  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!captchaToken) {
      console.warn('No captcha token provided, redirecting back');
      navigate(referrer, { replace: true });
      return;
    }

    const loadOrder = async () => {
      try {
        const data = await api.confirmOrder(captchaToken);
        setOrderData(data);
      } catch (err) {
        console.error('Error loading order:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [captchaToken, referrer, navigate]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: locale === 'pt-BR' ? 'BRL' : 'ARS',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-yellow-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (error || !orderData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.errorLoading}</h2>
          <p className="text-gray-600 mb-6">No pudimos cargar la información de tu pedido.</p>
          <button
            onClick={() => navigate(referrer)}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {t.confirmationTitle}
          </h1>
          <p className="text-gray-600 text-lg mb-4">{t.confirmationSubtitle}</p>
          <StatusBadge status={orderData.status} t={t} />
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">{t.orderNumber}</p>
              <p className="text-lg font-bold text-gray-900">{orderData.orderNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">{t.estimatedDelivery}</p>
              <p className="text-lg font-semibold text-gray-900">{orderData.estimatedDelivery}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Tracking</p>
              <p className="text-lg font-mono text-blue-600">{orderData.trackingNumber}</p>
            </div>
          </div>

          <div className="h-px bg-gray-200 my-6"></div>

          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">{t.shippingAddress}</h3>
            </div>
            <div className="pl-7 text-gray-700">
              <p className="font-medium">{orderData.user.fullName}</p>
              <p>{orderData.shipping.address}</p>
              <p>{orderData.shipping.country}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-900 text-lg">{t.orderSummary}</h3>
          </div>

          <div className="space-y-4">
            {orderData.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">
                    {t.quantity}: {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-gray-900">
                  {formatCurrency(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t-2 border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold text-gray-900">{t.total}</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(orderData.total)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate(`/tracking/${orderData.trackingNumber}`)}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Truck className="w-5 h-5" />
            {t.trackOrder}
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-white text-blue-600 font-semibold rounded-lg border-2 border-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Package className="w-5 h-5" />
            {t.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;