import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useDebounce } from '@hooks/useDebounce';
import { useLocale } from '@hooks/useLocale';
import { api } from '@services/api';
import { validateField } from '@utils/validators';
import { translations } from '../../locales/translations';
import type { Country, FormState } from '../../types/index';

const CaptchaComponent: React.FC<{
  onVerify: (verified: boolean) => void;
  locale: string;
}> = ({ onVerify, locale }) => {
  const [isChecked, setIsChecked] = useState(false);
  const t = translations[locale as keyof typeof translations];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setIsChecked(checked);
    onVerify(checked);
  };

  return (
    <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isChecked}
          onChange={handleChange}
          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-sm font-medium text-gray-700">
          {t.imNotRobot}
        </span>
      </label>
    </div>
  );
};

const CheckoutVerification: React.FC = () => {
  const navigate = useNavigate();
  const locale = useLocale();
  const t = translations[locale];
  const {pathname} = useLocation();

  const [countries, setCountries] = useState<Country[]>([]);
  const [formState, setFormState] = useState<FormState>({
    data: {
      fullName: '',
      countryId: '',
      address: '',
    },
    errors: {},
    isSubmitting: false,
    isSaving: false,
  });

  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string>('');
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const captchaRef = useRef<HTMLDivElement>(null);
  const debouncedData = useDebounce(formState.data, 1000);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const countriesData = await api.getCountries();
        setCountries(countriesData);

        const savedData = localStorage.getItem('checkout-data');
        if (savedData) {
          const parsed = JSON.parse(savedData);
          setFormState(prev => ({ ...prev, data: parsed }));
          return;
        }

        const userData = await api.getUserData();
        if (userData) {
          setFormState(prev => ({ ...prev, data: userData }));
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (debouncedData.fullName) {
      setAutoSaveStatus('saving');
      localStorage.setItem('checkout-data', JSON.stringify(debouncedData));
      
      api.saveUserData(debouncedData).then(() => {
        setAutoSaveStatus('saved');
        setTimeout(() => setAutoSaveStatus('idle'), 2000);
      });
    }
  }, [debouncedData]);

  useEffect(() => {
    if (process.env.NODE_ENV === 'test') {
      setShowCaptcha(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShowCaptcha(true);
        }
      },
      { threshold: 0.1 }
    );

    if (captchaRef.current) {
      observer.observe(captchaRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleCaptchaVerify = (verified: boolean) => {
    setCaptchaVerified(verified);
    if (verified) {
      const token = 'captcha-token-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
      setCaptchaToken(token);
    } else {
      setCaptchaToken('');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormState(prev => ({
      ...prev,
      data: { ...prev.data, [name]: value },
      errors: { ...prev.errors, [name]: '' },
    }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const error = validateField(name, value, locale, t);
    
    if (error) {
      setFormState(prev => ({
        ...prev,
        errors: { ...prev.errors, [name]: error },
      }));
    }
  };

  // ✅ Actualizado: Enviar referrer y captchaToken
  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    
    Object.entries(formState.data).forEach(([key, value]) => {
      const error = validateField(key, value, locale, t);
      if (error) errors[key] = error;
    });

    if (Object.keys(errors).length > 0) {
      setFormState(prev => ({ ...prev, errors }));
      const firstError = document.querySelector('.border-red-500');
      if (firstError && typeof firstError.scrollIntoView === 'function') {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (!captchaToken || !captchaVerified) {
      alert('Por favor complete la verificación de seguridad');
      return;
    }

    setFormState(prev => ({ ...prev, isSubmitting: true }));

    try {
      const captchaResponse = await api.verifyCaptcha(captchaToken);
      
      if (captchaResponse.valid) {
        await api.saveUserData(formState.data);
        localStorage.removeItem('checkout-data');
        
        const queryParams = new URLSearchParams({
          referrer: pathname,
          captchaToken: captchaToken,
        });
        
        navigate(`/checkout?${queryParams.toString()}`, {
          replace: true,
        });
      } else {
        throw new Error('Captcha verification failed');
      }
    } catch (error) {
      console.error('Error submitting:', error);
      alert('Error al verificar. Por favor intenta nuevamente.');
      setFormState(prev => ({ ...prev, isSubmitting: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-yellow-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-600">{t.subtitle}</p>
          
          {autoSaveStatus === 'saved' && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              <CheckCircle2 className="w-4 h-4" />
              {t.autoSaved}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <div className="space-y-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                {t.fullName}
              </label>
              <input
                id="fullName"
                type="text"
                name="fullName"
                placeholder="Juan Pérez"
                value={formState.data.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formState.errors.fullName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {formState.errors.fullName && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {formState.errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="countryId" className="block text-sm font-medium text-gray-700 mb-2">
                {t.country}
              </label>
              <select
                id="countryId"
                name="countryId"
                value={formState.data.countryId}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formState.errors.countryId ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">{t.selectCountry}</option>
                {countries.map(country => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
              {formState.errors.countryId && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {formState.errors.countryId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                {t.address}
              </label>
              <input
                id="address"
                type="text"
                name="address"
                placeholder="Av. Corrientes 1234"
                value={formState.data.address}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formState.errors.address ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {formState.errors.address && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {formState.errors.address}
                </p>
              )}
            </div>
          </div>

          <div ref={captchaRef}>
            {showCaptcha ? (
              <CaptchaComponent onVerify={handleCaptchaVerify} locale={locale} />
            ) : (
              <div className="mt-6 h-16 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={formState.isSubmitting || !captchaVerified}
            className="w-full mt-8 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {formState.isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t.loading}
              </>
            ) : (
              t.submit
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutVerification;