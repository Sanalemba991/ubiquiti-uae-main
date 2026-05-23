'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, LayoutGrid, Layers, ShieldCheck, Zap, Network, Info, Hash, Link2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export default function ProductsClient({
  categories
}: {
  categories: any[]
}) {
  const [activeInfo, setActiveInfo] = useState<string | null>(null);

  const getIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('switch')) return <Network size={32} />;
    if (n.includes('security') || n.includes('camera') || n.includes('protect')) return <ShieldCheck size={32} />;
    if (n.includes('wireless') || n.includes('wifi') || n.includes('access')) return <Zap size={32} />;
    return <Layers size={32} />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-32">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((category, i) => (
          <motion.div
            key={category._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link
              href={`/products/${category.slug}`}
              className="group relative flex flex-col h-full bg-gray-900/40 border border-gray-800 rounded-[3rem] p-10 overflow-hidden hover:border-blue-500/50 transition-all duration-500 hover:shadow-[0_0_50px_-12px_rgba(59,130,246,0.2)]"
            >
              {/* Decorative Background Element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/10 transition-all duration-700" />

              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between mb-8">
                  <div className="bg-blue-600/10 p-5 rounded-2xl text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-lg shadow-blue-900/10">
                    {getIcon(category.name)}
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded-xl border border-gray-700 group-hover:border-blue-500/30 transition-all">
                    <ArrowRight size={20} className="text-gray-500 group-hover:text-blue-500 group-hover:translate-x-2 transition-all duration-500" />
                  </div>
                </div>

                {/* Main Category Image */}
                {category.image?.url ? (
                  <div className="relative w-full h-56 mb-8 rounded-[2rem] overflow-hidden border border-gray-800 group-hover:border-blue-500/30 transition-all duration-500 shadow-2xl">
                    <Image
                      src={category.image.url}
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                ) : (
                  <div className="relative w-full h-56 mb-8 rounded-[2rem] overflow-hidden bg-gray-800/50 border border-dashed border-gray-700 flex flex-col items-center justify-center text-gray-600">
                    {getIcon(category.name)}
                    <span className="text-xs mt-3 uppercase tracking-widest font-bold opacity-50">No Image Available</span>
                  </div>
                )}

                <h3 className="text-3xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors leading-tight">
                  {category.name}
                </h3>

                <p className="text-gray-500 text-lg leading-relaxed mb-8 flex-1">
                  {category.description || `High-performance ${category.name} solutions engineered for maximum reliability and enterprise-scale deployments.`}
                </p>

                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-blue-500 group-hover:tracking-[0.3em] transition-all duration-500">
                  Explore Subcategories
                </div>
              </div>

              {/* Product Info Overlay */}
              <AnimatePresence>
                {activeInfo === category._id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 pt-6 border-t border-gray-800 space-y-4"
                  >
                    <div className="flex items-center gap-3 text-gray-400">
                      <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                        <Hash size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Products Available</span>
                        <span className="text-white font-mono">{category.productCount || 0} Products</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-gray-400">
                      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                        <Link2 size={16} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Data Slug</span>
                        <span className="text-white font-mono text-sm">{category.slug}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Show Info Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveInfo(activeInfo === category._id ? null : category._id);
                }}
                className="absolute top-10 right-24 p-3 rounded-xl bg-gray-800/50 text-gray-400 hover:text-white hover:bg-blue-600 transition-all duration-300 border border-gray-700"
                title="Show Details"
              >
                <Info size={18} />
              </button>

              {/* Subtle visual accent */}
              <div className="absolute bottom-0 left-10 right-10 h-1 bg-gradient-to-r from-transparent via-blue-500/0 to-transparent group-hover:via-blue-500/40 transition-all duration-700" />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Trust/Support Section */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-32 p-12 rounded-[3rem] bg-gradient-to-br from-blue-600/10 to-purple-600/5 border border-blue-500/10 text-center"
      >
        <h2 className="text-3xl font-bold text-white mb-6">Need help choosing the right system?</h2>
        <p className="text-gray-400 max-w-2xl mx-auto mb-10 text-lg">Our engineering team can help you design a unified network architecture tailored to your specific requirements.</p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold px-10 py-4 rounded-2xl transition-all shadow-xl shadow-blue-900/20 group"
        >
          Consult an Expert
          <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
        </Link>
      </motion.div>
    </div>
  );
}
