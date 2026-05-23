import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Subcategory from '@/models/Subcategory';
import ProductDetailClient from './ProductDetailClient';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ 
  params 
}: { 
  params: Promise<{ slug: string; productSlug: string }> 
}) {
  const { productSlug } = await params;
  await dbConnect();

  const product = await Product.findOne({ slug: productSlug })
    .populate('category')
    .populate('subcategory')
    .lean();

  if (!product) {
    return notFound();
  }

  const serializedProduct = JSON.parse(JSON.stringify(product));

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <ProductDetailClient product={serializedProduct} />
    </div>
  );
}
