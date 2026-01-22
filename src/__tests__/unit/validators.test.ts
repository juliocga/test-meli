import { describe, it, expect } from 'vitest';
import { validators, validateField } from '@utils/validators';
import { translations } from '../../locales/translations';

describe('Validators', () => {
  describe('required', () => {
    it('debería validar campos requeridos', () => {
      expect(validators.required('Juan Pérez')).toBe(true);
      expect(validators.required('  ')).toBe(false);
      expect(validators.required('')).toBe(false);
    });
  });

  describe('fullName', () => {
    it('debería validar nombres completos válidos', () => {
      expect(validators.fullName('Juan Pérez')).toBe(true);
      expect(validators.fullName('María José García López')).toBe(true);
      expect(validators.fullName('Ana De La Cruz')).toBe(true);
    });

    it('debería rechazar nombres incompletos', () => {
      expect(validators.fullName('Juan')).toBe(false);
      expect(validators.fullName('  ')).toBe(false);
      expect(validators.fullName('')).toBe(false);
    });

    it('debería manejar espacios extras', () => {
      expect(validators.fullName('Juan  Pérez')).toBe(true);
      expect(validators.fullName('  Juan   Pérez  ')).toBe(true);
    });
  });

  describe('validateField', () => {
    const t = translations['es-AR'];

    it('debería retornar error para campos vacíos', () => {
      const error = validateField('fullName', '', 'es-AR', t);
      expect(error).toBe(t.errors.required);
    });

    it('debería retornar error para nombre incompleto', () => {
      const error = validateField('fullName', 'Juan', 'es-AR', t);
      expect(error).toBe(t.errors.fullName);
    });

    it('debería retornar string vacío para datos válidos', () => {
      const error = validateField('fullName', 'Juan Pérez', 'es-AR', t);
      expect(error).toBe('');
    });

    it('debería validar otros campos requeridos', () => {
      const error1 = validateField('address', '', 'es-AR', t);
      expect(error1).toBe(t.errors.required);

      const error2 = validateField('address', 'Av. Corrientes 1234', 'es-AR', t);
      expect(error2).toBe('');
    });
  });
});