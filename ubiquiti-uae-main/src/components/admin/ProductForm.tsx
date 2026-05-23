'use client';
import { useState, useEffect } from 'react';
import { Image as ImageIcon, X, Plus, Loader2, ListChecks } from 'lucide-react';
import { toast } from 'react-toastify';
import Image from 'next/image';

interface ProductFormProps {
  initialData?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ProductForm({ initialData, onSuccess, onCancel }: ProductFormProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    description: initialData?.description || '',
    keyFeatures: initialData?.keyFeatures?.join('\n') || '', // Simplified to string
    category: initialData?.category?._id || initialData?.category || '',
    subcategory: initialData?.subcategory?._id || initialData?.subcategory || '',
    images: initialData?.images || [],
  });

  const [newImages, setNewImages] = useState<string[]>([]);

  useEffect(() => {
    const fetchCats = async () => {
      const [cRes, sRes] = await Promise.all([
        fetch('/api/category').then(r => r.json()),
        fetch('/api/subcategory').then(r => r.json()),
      ]);
      setCategories(cRes);
      setSubcategories(sRes);
    };
    fetchCats();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setNewImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_: any, i: number) => i !== index)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        images: [...formData.images, ...newImages],
        keyFeatures: formData.keyFeatures.split('\n').map((f: string) => f.trim()).filter((f: string) => f !== ''),
      };

      const url = initialData ? `/api/products/${initialData._id}` : '/api/products';
      const method = initialData ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        toast.success(initialData ? 'Product updated' : 'Product created');
        onSuccess();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const filteredSubcategories = subcategories.filter(s => 
    (typeof s.parentCategory === 'object' ? s.parentCategory._id : s.parentCategory) === formData.category
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Product Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => {
                const name = e.target.value;
                const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                setFormData({ ...formData, name, slug });
              }}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Ubiquiti Dream Machine Pro"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Slug</label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
              placeholder="product-slug"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Category</label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value, subcategory: '' })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Select</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Subcategory</label>
              <select
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                disabled={!formData.category}
              >
                <option value="">Select (Optional)</option>
                {filteredSubcategories.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Images</label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {formData.images.map((img: any, i: number) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-gray-700 group">
                  <Image src={img.url} alt="Product" fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(i)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {newImages.map((img: string, i: number) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-blue-500/50 group">
                  <Image src={img} alt="New" fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              <label className="aspect-square rounded-lg border-2 border-dashed border-gray-700 hover:border-blue-500 flex flex-col items-center justify-center cursor-pointer transition-all bg-gray-800/50">
                <Plus size={20} className="text-gray-500" />
                <span className="text-[10px] text-gray-500 mt-1 uppercase font-bold">Add</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block flex items-center gap-2">
              <ListChecks size={14} /> Key Features (One per line)
            </label>
            <textarea
              rows={4}
              value={formData.keyFeatures}
              onChange={(e) => setFormData({ ...formData, keyFeatures: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none text-sm"
              placeholder="Enterprise-grade security&#10;PoE+ Support&#10;Cloud Orchestration"
            ></textarea>
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Detailed Description</label>
        <textarea
          required
          rows={6}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
          placeholder="Detailed product description..."
        ></textarea>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-[2] py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/30 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : (initialData ? 'Update Product' : 'Create Product')}
        </button>
      </div>
    </form>
  );
}
