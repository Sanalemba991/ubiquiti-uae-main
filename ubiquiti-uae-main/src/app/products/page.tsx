import ProductsClient from './ProductsClient';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  await dbConnect();

  // Fetch categories and their product counts
  const categories = await Category.find({}).lean();
  
  const categoriesWithCounts = await Promise.all(categories.map(async (cat: any) => {
    const productCount = await Product.countDocuments({ category: cat._id });
    return {
      ...cat,
      productCount
    };
  }));

  const serializedCategories = JSON.parse(JSON.stringify(categoriesWithCounts));

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header Section */}
      <div className="relative pt-32 pb-20 px-4 text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.08)_0%,_transparent_70%)] pointer-events-none" />
        <div className="max-w-4xl mx-auto relative z-10">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-8 tracking-tight">
            Our <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">Categories</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg md:text-xl font-medium leading-relaxed">
            Select a solution category to explore our professional enterprise hardware ecosystem.
          </p>
        </div>
      </div>

      <ProductsClient categories={serializedCategories} />
    </div>
  );
}
