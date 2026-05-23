import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Admin from '@/models/Admin';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const searchEmail = email.trim().toLowerCase();
    
    // --- AUTO-SEED LOGIC ---
    // If no admin exists in the database, create one immediately using .env credentials
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      console.log('[AUTH] No admin found. Auto-seeding from .env...');
      const seedEmail = (process.env.EMAIL || 'admin@ubiquiti.ae').trim().toLowerCase();
      const seedPassword = process.env.PASSWORD || 'adminpassword123';
      const hashedPassword = await bcrypt.hash(seedPassword, 12);
      
      await Admin.create({
        name: 'Super Admin',
        email: seedEmail,
        password: hashedPassword,
      });
      console.log('[AUTH] Auto-seed complete.');
    }
    // -----------------------

    const admin = await Admin.findOne({ email: searchEmail }).select('+password');

    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found' }, { status: 401 });
    }

    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET as string,
      { expiresIn: '1d' }
    );

    const response = NextResponse.json({
      success: true,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      }
    });

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 86400,
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('[AUTH] Server Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
