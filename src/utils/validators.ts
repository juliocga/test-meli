/* eslint-disable @typescript-eslint/no-explicit-any */
export const validators = {
  required: (value: string): boolean => {
    return value.trim().length > 0;
  },
  
  fullName: (value: string): boolean => {
    return value.trim().split(' ').filter(word => word.length > 0).length >= 2;
  },
};

export const validateField = (
  name: string, 
  value: string, 
  locale: string,
  t: any
): string => {
  if (!validators.required(value)) {
    return t.errors.required;
  }

  if (name === 'fullName' && !validators.fullName(value)) {
    return t.errors.fullName;
  }

  return '';
};