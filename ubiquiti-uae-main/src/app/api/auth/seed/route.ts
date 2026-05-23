import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await dbConnect();
    
    // Get credentials from .env
    const email = (process.env.EMAIL || 'admin@ubiquiti.ae').trim().toLowerCase();
    const password = process.env.PASSWORD || 'adminpassword123';
    
    // Manual hashing to be 100% sure
    const hashedPassword = await bcrypt.hash(password, 12);

    // Delete all existing admins to start fresh
    await Admin.deleteMany({});
    
    const admin = await Admin.create({
      name: 'Super Admin',
      email: email,
      password: hashedPassword,
    });

    return NextResponse.json({
      success: true,
      message: 'DATABASE RESET: Admin seeded fresh from .env',
      details: {
        email: email,
        modelUsed: 'AdminUser'
      }
    });
  } catch (error: any) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
