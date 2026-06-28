import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuthService } from '../services/authService';

export async function register(req: Request, res: Response) {
  const { name, email, password, role, weddingDate, budgetLimit } = req.body;

  try {
    if (!name || !email || !password || !role) {
      res.status(400).json({ error: 'Name, email, password, and role are required.' });
      return;
    }

    const { token, user } = await AuthService.registerUser({
      name,
      email,
      password,
      role,
      weddingDate,
      budgetLimit,
    });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        weddingDate: user.weddingDate,
        budgetLimit: user.budgetLimit,
        isVerified: user.isVerified,
        theme: user.theme,
        currency: user.currency,
      },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const { token, user } = await AuthService.loginUser({ email, password });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        weddingDate: user.weddingDate,
        budgetLimit: user.budgetLimit,
        isVerified: user.isVerified,
        theme: user.theme,
        currency: user.currency,
      },
    });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body;
  try {
    await AuthService.forgotPassword(email);
    res.json({ message: 'Password reset code sent to email.' });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

export async function resetPassword(req: Request, res: Response) {
  const { email, resetCode, newPassword } = req.body;
  try {
    await AuthService.resetPassword({ email, resetCode, newPassword });
    res.json({ message: 'Password reset successful.' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const { email, verificationCode } = req.body;
  try {
    await AuthService.verifyEmail({ email, verificationCode });
    res.json({ message: 'Email verified successfully.' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const user = await AuthService.getMe(req.user.id);
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      weddingDate: user.weddingDate,
      budgetLimit: user.budgetLimit,
      isVerified: user.isVerified,
      theme: user.theme,
      currency: user.currency,
    });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const updated = await AuthService.updateProfile(req.user.id, req.body);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function oauthLogin(req: Request, res: Response) {
  const { provider, email, name } = req.body;
  try {
    if (!email || !name) {
      res.status(400).json({ error: 'Email and name are required.' });
      return;
    }

    const { token, user } = await AuthService.oauthLogin({ provider, email, name });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        weddingDate: user.weddingDate,
        budgetLimit: user.budgetLimit,
        isVerified: user.isVerified,
        theme: user.theme,
        currency: user.currency,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
