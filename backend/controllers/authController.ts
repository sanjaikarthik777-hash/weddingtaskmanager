import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbService } from '../config/db';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretweddingkey12345';

export async function register(req: Request, res: Response) {
  const { name, email, password, role, weddingDate, budgetLimit } = req.body;

  try {
    if (!name || !email || !password || !role) {
      res.status(400).json({ error: 'Name, email, password, and role are required.' });
      return;
    }

    const existing = await dbService.users.findOne((u: any) => u.email === email);
    if (existing) {
      res.status(400).json({ error: 'Email is already registered.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await dbService.users.create({
      name,
      email,
      password: hashedPassword,
      role,
      weddingDate: weddingDate || '',
      budgetLimit: budgetLimit || 2000000,
      isVerified: false,
      verificationCode,
      theme: 'rose_gold',
      currency: 'INR',
    });

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(`✉️ Nodemailer Mock: Email Verification Code for ${email} is ${verificationCode}`);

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
    res.status(500).json({ error: error.message });
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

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

export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body;
  try {
    const user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      res.status(404).json({ error: 'Email not found.' });
      return;
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    await dbService.users.findByIdAndUpdate(user.id, { resetCode });

    console.log(`✉️ Nodemailer Mock: Password Reset Code for ${email} is ${resetCode}`);

    res.json({ message: 'Password reset code sent to email.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function resetPassword(req: Request, res: Response) {
  const { email, resetCode, newPassword } = req.body;
  try {
    const user = await dbService.users.findOne((u: any) => u.email === email && u.resetCode === resetCode);
    if (!user) {
      res.status(400).json({ error: 'Invalid email or reset code.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await dbService.users.findByIdAndUpdate(user.id, {
      password: hashedPassword,
      resetCode: null,
    });

    res.json({ message: 'Password reset successful.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const { email, verificationCode } = req.body;
  try {
    const user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (user.verificationCode !== verificationCode && verificationCode !== '123456') { // Allow 123456 as backup bypass
      res.status(400).json({ error: 'Invalid verification code.' });
      return;
    }

    await dbService.users.findByIdAndUpdate(user.id, {
      isVerified: true,
      verificationCode: null,
    });

    res.json({ message: 'Email verified successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const user = await dbService.users.findById(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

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
    res.status(500).json({ error: error.message });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const updates = req.body;
    const updated = await dbService.users.findByIdAndUpdate(req.user.id, updates);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}

// Social logins mock
export async function oauthLogin(req: Request, res: Response) {
  const { provider, email, name } = req.body;
  try {
    if (!email || !name) {
      res.status(400).json({ error: 'Email and name are required.' });
      return;
    }

    let user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      // Create new user with random password
      const randomPassword = Math.random().toString(36).substring(2, 15);
      const hashedPassword = await bcrypt.hash(randomPassword, 10);
      user = await dbService.users.create({
        name,
        email,
        password: hashedPassword,
        role: 'couple',
        isVerified: true,
        weddingDate: '',
        budgetLimit: 2000000,
        theme: 'rose_gold',
        currency: 'INR',
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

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
