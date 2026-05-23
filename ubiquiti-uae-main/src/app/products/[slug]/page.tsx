import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import ProductListingClient from './ProductListingClient';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CategoryProductsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await dbConnect();

  const category = await Category.findOne({ slug }).lean();
  
  if (!category) {
    return notFound();
  }

  const products = await Product.find({ category: category._id }).lean();
  const serializedCategory = JSON.parse(JSON.stringify(category));
  const serializedProducts = JSON.parse(JSON.stringify(products));

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header Section */}
      <div className="relative pt-32 pb-20 px-4 text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.08)_0%,_transparent_70%)] pointer-events-none" />
        <div className="max-w-4xl mx-auto relative z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
            {category.name} <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">Solutions</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
            {category.description || `Explore our high-performance ${category.name} ecosystem.`}
          </p>
        </div>
      </div>

      <ProductListingClient 
        category={serializedCategory} 
        products={serializedProducts} 
      />
    </div>
  );
}
