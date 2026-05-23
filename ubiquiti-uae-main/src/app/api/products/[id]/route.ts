import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import { uploadImage, deleteImage } from '@/utils/cloudinary';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await dbConnect();
    const product = await Product.findById(id).populate('category').populate('subcategory');
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await dbConnect();
    const { name, slug, description, keyFeatures, images, category, subcategory } = await req.json();
    const product = await Product.findById(id);

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    if (name) product.name = name;
    if (slug) product.slug = slug;
    if (description) product.description = description;
    if (keyFeatures) product.keyFeatures = keyFeatures;
    if (category) product.category = category;
    if (subcategory) product.subcategory = subcategory;

    if (images && Array.isArray(images)) {
      // Logic for updating images can be complex. 
      // For simplicity, if new images are provided as base64, we add them.
      // In a real app, you'd might want to specify which ones to delete.
      let newImages = [];
      for (const img of images) {
        if (typeof img === 'string' && img.startsWith('data:image')) {
          const uploaded = await uploadImage(img, 'products');
          newImages.push(uploaded);
        } else {
          // Keep existing image object
          newImages.push(img);
        }
      }
      product.images = newImages;
    }

    await product.save();
    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await dbConnect();
    const product = await Product.findById(id);
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    // Delete all images from Cloudinary
    for (const img of product.images) {
      if (img.public_id) {
        await deleteImage(img.public_id);
      }
    }

    await Product.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
