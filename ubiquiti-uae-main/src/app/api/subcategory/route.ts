import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Subcategory from '@/models/Subcategory';
import { uploadImage } from '@/utils/cloudinary';

export async function GET() {
  try {
    await dbConnect();
    const subcategories = await Subcategory.find({}).populate('parentCategory').sort({ createdAt: -1 });
    return NextResponse.json(subcategories);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { parentCategory, name, slug, description, image } = await req.json();

    if (!parentCategory || !name || !slug) {
      return NextResponse.json({ error: 'Parent category, name and slug are required' }, { status: 400 });
    }

    let imageData = null;
    if (image) {
      imageData = await uploadImage(image, 'subcategories');
    }

    const subcategory = await Subcategory.create({
      parentCategory,
      name,
      slug,
      description,
      image: imageData,
    });

    return NextResponse.json(subcategory, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
