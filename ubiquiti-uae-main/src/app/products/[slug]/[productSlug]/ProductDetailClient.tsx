'use client';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Info, Hash, Link2, Package, ArrowLeft,
  CheckCircle2, AlignLeft, ShieldCheck,
  Zap, Network, Star
} from 'lucide-react';
import Link from 'next/link';
import InquiryForm from '@/components/product/InquiryForm';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ProductDetailClient({ product }: { product: any }) {
  return (
    <div className="max-w-7xl mx-auto px-4 pt-32 pb-32">
      {/* Breadcrumbs / Back Navigation */}
      <div className="mb-12 flex items-center justify-between">
        <Link
          href={`/products/${product.category?.slug || ''}`}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to {product.category?.name || 'Category'}
        </Link>
        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest">
          <Link href="/products" className="hover:text-blue-500">Products</Link>
          <span>/</span>
          <span className="text-gray-300">{product.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Left Side: Product Media & Details */}
        <div className="space-y-12">
          {/* Main Image Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square relative bg-gray-900/40 rounded-[3rem] border border-gray-800 overflow-hidden shadow-2xl group"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <Image
              src={product.images?.[0]?.url || '/placeholder.png'}
              alt={product.name}
              fill
              className="object-contain p-12 transition-transform duration-700 group-hover:scale-105"
            />

            {/* Status Badge */}
            <div className="absolute top-8 left-8 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full shadow-xl">
              Enterprise Grade
            </div>
          </motion.div>

          {/* Product Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-900/20 rounded-[2.5rem] border border-gray-800/50 p-10 backdrop-blur-sm"
          >
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                <AlignLeft size={20} />
              </div>
              About this Product
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg mb-8">
              {product.description}
            </p>

            {/* Key Features Grid */}
            {product.keyFeatures && product.keyFeatures.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {product.keyFeatures.map((feature: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-3 text-gray-300 bg-gray-800/40 p-4 rounded-2xl border border-gray-700/30">
                    <CheckCircle2 className="text-blue-500 shrink-0" size={18} />
                    <span className="text-sm font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Technical Identity Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-8 rounded-[2rem] bg-gradient-to-br from-blue-600/5 to-cyan-600/5 border border-blue-500/10"
          >
            <div className="flex items-center gap-3 mb-6">
              <Hash className="text-blue-500" size={20} />
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-400">Technical Identity</span>
            </div>
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <span className="block text-[10px] text-gray-500 uppercase font-black tracking-widest">Global Status</span>
                <span className="text-emerald-400 font-bold flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Active & Available
                </span>
              </div>
              <div className="space-y-1">
                <span className="block text-[10px] text-gray-500 uppercase font-black tracking-widest">System Slug</span>
                <span className="text-gray-300 font-mono text-sm">{product.slug}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Header & Inquiry Form */}
        <div className="lg:sticky lg:top-32 h-fit space-y-8">
          <div>
            <div className="flex items-center gap-2 text-blue-500 font-bold text-sm uppercase tracking-widest mb-4">
              <Star size={16} fill="currentColor" />
              Official Distributor UAE
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
              {product.name}
            </h1>
            <div className="h-1.5 w-24 bg-blue-600 rounded-full mb-8" />
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-[3rem] overflow-hidden shadow-2xl relative">
            <div className="p-10 border-b border-gray-800 bg-gray-800/30">
              <h3 className="text-2xl font-bold text-white mb-2">Request Enterprise Quote</h3>
              <p className="text-gray-400 text-sm">Submit your requirements and our engineering team will get back to you with the best pricing.</p>
            </div>
            <div className="p-10">
              <InquiryForm
                productId={product._id}
                productName={product.name}
              />
            </div>
          </div>

          {/* Support Banner */}
          <div className="p-8 rounded-[2rem] bg-gray-900/40 border border-gray-800 flex items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-500 shrink-0">
              <Zap size={28} />
            </div>
            <div>
              <h4 className="text-white font-bold mb-1">Need rapid deployment?</h4>
              <p className="text-gray-500 text-sm">We offer same-day configuration and shipping for in-stock enterprise units.</p>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer theme="dark" />
    </div>
  );
}
