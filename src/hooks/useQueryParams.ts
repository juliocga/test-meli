import { useSearchParams } from 'react-router-dom';
import { useMemo } from 'react';

interface QueryParams {
  referrer: string;
  token: string;
  verified?: string;
}

export function useQueryParams(): QueryParams {
  const [searchParams] = useSearchParams();

  return useMemo(() => ({
    referrer: searchParams.get('referrer') || '/verify',
    token: searchParams.get('token') || '',
    verified: searchParams.get('verified') || '',
  }), [searchParams]);
}