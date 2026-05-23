import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Subcategory from '@/models/Subcategory';
import { uploadImage, deleteImage } from '@/utils/cloudinary';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await dbConnect();
    const subcategory = await Subcategory.findById(id).populate('parentCategory');
    if (!subcategory) return NextResponse.json({ error: 'Subcategory not found' }, { status: 404 });
    return NextResponse.json(subcategory);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await dbConnect();
    const { parentCategory, name, slug, description, image } = await req.json();
    const subcategory = await Subcategory.findById(id);

    if (!subcategory) return NextResponse.json({ error: 'Subcategory not found' }, { status: 404 });

    if (parentCategory) subcategory.parentCategory = parentCategory;
    if (name) subcategory.name = name;
    if (slug) subcategory.slug = slug;
    if (description !== undefined) subcategory.description = description;

    if (image && image.startsWith('data:image')) {
      if (subcategory.image && subcategory.image.public_id) {
        await deleteImage(subcategory.image.public_id);
      }
      subcategory.image = await uploadImage(image, 'subcategories');
    }

    await subcategory.save();
    return NextResponse.json(subcategory);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await dbConnect();
    const subcategory = await Subcategory.findById(id);
    if (!subcategory) return NextResponse.json({ error: 'Subcategory not found' }, { status: 404 });

    if (subcategory.image && subcategory.image.public_id) {
      await deleteImage(subcategory.image.public_id);
    }

    await Subcategory.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Subcategory deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
