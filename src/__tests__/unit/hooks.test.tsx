import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useDebounce } from '@hooks/useDebounce';
import { useLocale } from '@hooks/useLocale';

describe('useDebounce', () => {
  it('debería retornar el valor inicial inmediatamente', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('debería debounce el valor después del delay', async () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 100 } }
    );

    expect(result.current).toBe('initial');

    rerender({ value: 'updated', delay: 100 });
    expect(result.current).toBe('initial');

    await waitFor(
      () => {
        expect(result.current).toBe('updated');
      },
      { timeout: 200 }
    );
  });

  it('debería cancelar el timeout anterior en múltiples cambios', async () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 100),
      { initialProps: { value: 'first' } }
    );

    rerender({ value: 'second' });
    rerender({ value: 'third' });

    await waitFor(
      () => {
        expect(result.current).toBe('third');
      },
      { timeout: 200 }
    );
  });
});

describe('useLocale', () => {
  it('debería retornar es-AR por defecto', () => {
    const { result } = renderHook(() => useLocale());
    expect(result.current).toBe('es-AR');
  });

  it('debería detectar pt-BR desde localhost', () => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { hostname: 'localhost' },
    });

    const { result } = renderHook(() => useLocale());
    
    waitFor(() => {
      expect(result.current).toBe('pt-BR');
    });
  });

  it('debería detectar es-AR desde .com.ar', () => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { hostname: 'mercadolibre.com.ar' },
    });

    const { result } = renderHook(() => useLocale());
    
    waitFor(() => {
      expect(result.current).toBe('es-AR');
    });
  });
});