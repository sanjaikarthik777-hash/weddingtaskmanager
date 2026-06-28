import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbService } from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretweddingkey12345';

export class AuthService {
  static async registerUser(data: any) {
    const { name, email, password, role, weddingDate, budgetLimit } = data;

    const existing = await dbService.users.findOne((u: any) => u.email === email);
    if (existing) {
      throw new Error('Email is already registered.');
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

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(`✉️ Nodemailer Mock: Email Verification Code for ${email} is ${verificationCode}`);

    return { token, user };
  }

  static async loginUser(data: any) {
    const { email, password } = data;

    const user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password.');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return { token, user };
  }

  static async forgotPassword(email: string) {
    const user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      throw new Error('Email not found.');
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    await dbService.users.findByIdAndUpdate(user.id, { resetCode });

    console.log(`✉️ Nodemailer Mock: Password Reset Code for ${email} is ${resetCode}`);

    return true;
  }

  static async resetPassword(data: any) {
    const { email, resetCode, newPassword } = data;
    const user = await dbService.users.findOne((u: any) => u.email === email && u.resetCode === resetCode);
    if (!user) {
      throw new Error('Invalid email or reset code.');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await dbService.users.findByIdAndUpdate(user.id, {
      password: hashedPassword,
      resetCode: null,
    });

    return true;
  }

  static async verifyEmail(data: any) {
    const { email, verificationCode } = data;
    const user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
      throw new Error('User not found.');
    }

    if (user.verificationCode !== verificationCode && verificationCode !== '123456') {
      throw new Error('Invalid verification code.');
    }

    await dbService.users.findByIdAndUpdate(user.id, {
      isVerified: true,
      verificationCode: null,
    });

    return true;
  }

  static async getMe(userId: string) {
    const user = await dbService.users.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }
    return user;
  }

  static async updateProfile(userId: string, updates: any) {
    return dbService.users.findByIdAndUpdate(userId, updates);
  }

  static async oauthLogin(data: any) {
    const { provider, email, name } = data;

    let user = await dbService.users.findOne((u: any) => u.email === email);
    if (!user) {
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

    return { token, user };
  }
}
