'use client';
import { useEffect, useState } from 'react';
import { 
  Tags, 
  Layers, 
  Package, 
  MessageSquare, 
  Mail, 
  TrendingUp,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({
    categories: 0,
    subcategories: 0,
    products: 0,
    inquiries: 0,
    messages: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [cats, subs, prods, inqs, msgs] = await Promise.all([
          fetch('/api/categories').then(res => res.json()),
          fetch('/api/subcategories').then(res => res.json()),
          fetch('/api/products').then(res => res.json()),
          fetch('/api/inquiries').then(res => res.json()),
          fetch('/api/contact').then(res => res.json()),
        ]);

        setStats({
          categories: cats.length || 0,
          subcategories: subs.length || 0,
          products: prods.length || 0,
          inquiries: inqs.length || 0,
          messages: msgs.length || 0,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const chartData = [
    { name: 'Categories', value: stats.categories, color: '#3b82f6' },
    { name: 'Subcategories', value: stats.subcategories, color: '#8b5cf6' },
    { name: 'Products', value: stats.products, color: '#10b981' },
    { name: 'Inquiries', value: stats.inquiries, color: '#f59e0b' },
    { name: 'Messages', value: stats.messages, color: '#ef4444' },
  ];

  const cards = [
    { title: 'Total Categories', value: stats.categories, icon: Tags, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Subcategories', value: stats.subcategories, icon: Layers, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'Total Products', value: stats.products, icon: Package, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { title: 'New Inquiries', value: stats.inquiries, icon: MessageSquare, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { title: 'Contact Messages', value: stats.messages, icon: Mail, color: 'text-rose-500', bg: 'bg-rose-500/10' },
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-[60vh] text-gray-400">Loading statistics...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-gray-400 mt-2">Welcome back! Here's what's happening with your store.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-gray-900 border border-gray-800 p-6 rounded-2xl hover:border-gray-700 transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.bg} p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                  <Icon className={card.color} size={24} />
                </div>
                <TrendingUp size={16} className="text-gray-600" />
              </div>
              <p className="text-gray-400 text-sm font-medium">{card.title}</p>
              <h3 className="text-2xl font-bold text-white mt-1">{card.value}</h3>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 p-8 rounded-2xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-white">Inventory & Activity</h2>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock size={14} />
              <span>Real-time data</span>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#9ca3af" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#9ca3af" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-6">Recent Quick Actions</h2>
          <div className="space-y-4">
            {[
              { label: 'Add New Product', href: '/admin/products?action=new', color: 'bg-blue-600' },
              { label: 'View Inquiries', href: '/admin/inquiries', color: 'bg-purple-600' },
              { label: 'Update Categories', href: '/admin/categories', color: 'bg-emerald-600' },
            ].map((action) => (
              <button
                key={action.label}
                onClick={() => window.location.href = action.href}
                className="w-full text-left p-4 rounded-xl border border-gray-800 hover:bg-gray-800 transition-all flex items-center justify-between group"
              >
                <span className="text-gray-300 group-hover:text-white">{action.label}</span>
                <div className={`w-2 h-2 rounded-full ${action.color}`} />
              </button>
            ))}
          </div>
          
          <div className="mt-10 p-6 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-2xl border border-blue-500/20">
            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-2">Pro Tip</h4>
            <p className="text-gray-400 text-xs leading-relaxed">
              Keep your slugs SEO-friendly and always upload high-quality images for better conversion rates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
