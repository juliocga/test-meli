import { Request, Response } from 'express';

const countries = [
  { id: 'AR', name: 'Argentina', code: 'AR', locale: 'es-AR' },
  { id: 'BR', name: 'Brasil', code: 'BR', locale: 'pt-BR' },
  { id: 'MX', name: 'México', code: 'MX', locale: 'es-MX' },
  { id: 'CO', name: 'Colombia', code: 'CO', locale: 'es-CO' },
];

export const getCountries = async (req: Request, res: Response) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    res.json(countries);
  } catch (error) {
    console.error('Error fetching countries:', error);
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
};