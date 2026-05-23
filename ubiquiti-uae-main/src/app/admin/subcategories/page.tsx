'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Image as ImageIcon, Loader2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { toast } from 'react-toastify';
import Image from 'next/image';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  parentCategory: Category | string;
  image?: {
    url: string;
    public_id: string;
  };
}

export default function SubcategoriesPage() {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    parentCategory: '',
    image: '',
  });

  const fetchData = async () => {
    try {
      const [subsRes, catsRes] = await Promise.all([
        fetch('/api/subcategory'),
        fetch('/api/category'),
      ]);
      const subs = await subsRes.json();
      const cats = await catsRes.json();
      setSubcategories(subs);
      setCategories(cats);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingSubcategory 
        ? `/api/subcategory/${editingSubcategory._id}` 
        : '/api/subcategory';
      const method = editingSubcategory ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success(editingSubcategory ? 'Subcategory updated' : 'Subcategory created');
        setIsModalOpen(false);
        setEditingSubcategory(null);
        setFormData({ name: '', slug: '', description: '', parentCategory: '', image: '' });
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      const res = await fetch(`/api/subcategory/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Deleted');
        fetchData();
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openEditModal = (sub: Subcategory) => {
    setEditingSubcategory(sub);
    setFormData({
      name: sub.name,
      slug: sub.slug,
      description: sub.description || '',
      parentCategory: typeof sub.parentCategory === 'object' ? sub.parentCategory._id : sub.parentCategory,
      image: '',
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Subcategories</h1>
          <p className="text-gray-400 text-sm">Manage children of your categories</p>
        </div>
        <button
          onClick={() => {
            setEditingSubcategory(null);
            setFormData({ name: '', slug: '', description: '', parentCategory: '', image: '' });
            setIsModalOpen(true);
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-purple-900/20"
        >
          <Plus size={20} />
          <span>Add Subcategory</span>
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-800/50 text-gray-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Parent Category</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr><td colSpan={4} className="text-center py-12 text-gray-500"><Loader2 className="animate-spin mx-auto mb-2" /> Loading...</td></tr>
              ) : subcategories.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-12 text-gray-500">No subcategories found</td></tr>
              ) : (
                subcategories.map((sub) => (
                  <tr key={sub._id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="w-10 h-10 relative rounded bg-gray-800">
                        {sub.image?.url && <Image src={sub.image.url} alt={sub.name} fill className="object-cover rounded" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium">{sub.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-gray-800 border border-gray-700 rounded text-xs text-blue-400">
                        {typeof sub.parentCategory === 'object' ? sub.parentCategory.name : 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEditModal(sub)} className="p-2 hover:text-blue-400 transition-colors"><Edit size={16} /></button>
                        <button onClick={() => handleDelete(sub._id)} className="p-2 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSubcategory ? 'Edit Subcategory' : 'Add Subcategory'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Parent Category</label>
            <select
              required
              value={formData.parentCategory}
              onChange={(e) => setFormData({ ...formData, parentCategory: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Select Category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Subcategory Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => {
                const name = e.target.value;
                const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                setFormData({ ...formData, name, slug });
              }}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Slug</label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Brief description of this subcategory..."
            ></textarea>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Image</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg overflow-hidden relative group">
                {(formData.image || editingSubcategory?.image?.url) ? (
                  <Image src={formData.image || editingSubcategory?.image?.url || ''} alt="Preview" fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><ImageIcon className="text-gray-600" /></div>
                )}
                <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              </div>
              <span className="text-xs text-gray-500">Upload icon or image for this subcategory.</span>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-gray-800 rounded-xl">Cancel</button>
            <button type="submit" disabled={submitting} className="flex-[2] py-3 bg-purple-600 rounded-xl font-bold flex items-center justify-center gap-2">
              {submitting ? <Loader2 className="animate-spin" size={18} /> : (editingSubcategory ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
