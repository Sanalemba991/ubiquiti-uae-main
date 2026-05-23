import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import { uploadImage } from '@/utils/cloudinary';

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');
    const search = searchParams.get('search');

    let query: any = {};
    if (category) query.category = category;
    if (subcategory) query.subcategory = subcategory;
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const products = await Product.find(query)
      .populate('category')
      .populate('subcategory')
      .sort({ createdAt: -1 });
      
    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { name, slug, description, keyFeatures, images, category, subcategory } = await req.json();

    if (!name || !slug || !category) {
      return NextResponse.json({ error: 'Name, slug and category are required' }, { status: 400 });
    }

    let uploadedImages = [];
    if (images && Array.isArray(images)) {
      for (const img of images) {
        if (img.startsWith('data:image')) {
          const uploaded = await uploadImage(img, 'products');
          uploadedImages.push(uploaded);
        }
      }
    }

    const product = await Product.create({
      name,
      slug,
      description,
      keyFeatures,
      images: uploadedImages,
      category,
      subcategory,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
