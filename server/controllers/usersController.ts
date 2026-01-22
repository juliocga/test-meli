/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';

const userDatabase = new Map<string, any>();

export const getUserData = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    let userData = userDatabase.get(userId);
    
    if (!userData) {
      userData = {
        fullName: 'Juan Pérez',
        countryId: 'AR',
        address: 'Av. Corrientes 1234',
      };
    }

    await new Promise(resolve => setTimeout(resolve, 300));
    res.json(userData);
  } catch (error) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
};

export const saveUserData = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const userData = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    if (!userData.fullName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    userDatabase.set(userId, userData);

    console.log(`Saved data for user ${userId}:`, userData);

    await new Promise(resolve => setTimeout(resolve, 150));

    res.json({ 
      success: true, 
      message: 'Data saved successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error saving user data:', error);
    res.status(500).json({ error: 'Failed to save user data' });
  }
};