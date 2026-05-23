'use client';
import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Hash, Link2, Package, ArrowLeft, CheckCircle2, ShoppingCart, MessageSquare, AlignLeft } from 'lucide-react';
import Link from 'next/link';
import Modal from '@/components/ui/Modal';
import InquiryForm from '@/components/product/InquiryForm';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ProductListingClient({ 
  category, 
  products 
}: { 
  category: any; 
  products: any[] 
}) {
  const [activeProduct, setActiveProduct] = useState<string | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 pb-32">
      <div className="mb-12">
        <Link 
          href="/products"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Categories
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-900/40 rounded-[3rem] border border-gray-800">
          <Package size={48} className="mx-auto text-gray-700 mb-4" />
          <h2 className="text-2xl font-bold text-gray-500">No products found in this category</h2>
          <p className="text-gray-600 mt-2">Check back soon for new arrivals.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, i) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-gray-900/40 border border-gray-800 rounded-[2.5rem] p-8 overflow-hidden hover:border-blue-500/50 transition-all duration-500"
            >
              <div className="aspect-square relative mb-6 bg-gray-800/50 rounded-3xl overflow-hidden group-hover:scale-[1.02] transition-transform duration-500">
                {product.images?.[0]?.url ? (
                  <Image 
                    src={product.images[0].url} 
                    alt={product.name} 
                    fill 
                    className="object-contain p-6"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-700">
                    <Package size={64} />
                  </div>
                )}
              </div>

              <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-1">
                {product.name}
              </h3>
              
              <p className="text-gray-500 text-sm mb-6 line-clamp-2">
                {product.description}
              </p>

              <div className="flex items-center justify-between">
                <Link
                  href={`/products/${category.slug}/${product.slug}`}
                  className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2 group/btn"
                >
                  <MessageSquare size={18} />
                  View Details
                </Link>
              </div>

              {/* Quick Info (Revealed on Info icon click) */}
              <AnimatePresence>
                {activeProduct === product._id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 pt-6 border-t border-gray-800 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
                        <Hash size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-gray-500">Product No.</span>
                        <span className="text-white font-mono text-sm">PRD-{i + 1}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500">
                        <Link2 size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-gray-500">Data Slug</span>
                        <span className="text-white font-mono text-xs">{product.slug}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Info Toggle Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveProduct(activeProduct === product._id ? null : product._id);
                }}
                className="absolute top-8 right-8 p-3 rounded-xl bg-gray-800/80 text-gray-400 hover:text-white hover:bg-blue-600 transition-all border border-gray-700 backdrop-blur-sm"
                title="Quick Stats"
              >
                <Info size={18} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
      <ToastContainer theme="dark" />
    </div>
  );
}
