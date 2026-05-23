'use client';
import { useState, useEffect } from 'react';
import { MessageSquare, Loader2, Calendar, Mail, Building2, Package, Trash2, CheckCircle, Clock, Info } from 'lucide-react';
import { toast } from 'react-toastify';

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInquiries = async () => {
    try {
      const res = await fetch('/api/inquiries');
      const data = await res.json();
      setInquiries(data);
    } catch (error) {
      toast.error('Failed to fetch inquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Marked as ${newStatus}`);
        fetchInquiries();
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      const res = await fetch(`/api/inquiries?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Inquiry deleted');
        fetchInquiries();
      }
    } catch (error) {
      toast.error('Failed to delete inquiry');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Product Inquiries</h1>
          <p className="text-gray-400 text-sm mt-1">Manage and respond to customer hardware requests</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-gray-900 border border-gray-800 px-4 py-2 rounded-xl flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <span className="text-xs font-bold text-gray-400 uppercase">Pending: {inquiries.filter(i => i.status === 'pending').length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 text-gray-500">
            <Loader2 className="animate-spin mb-4" size={32} />
            <p>Loading your inbox...</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="text-center py-40 bg-gray-900/50 rounded-3xl border border-dashed border-gray-800 text-gray-500">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
            No inquiries at the moment
          </div>
        ) : (
          inquiries.map((inq) => (
            <div 
              key={inq._id} 
              className={`bg-gray-900 border rounded-[2rem] p-8 transition-all shadow-xl group relative overflow-hidden ${
                inq.status === 'resolved' ? 'border-gray-800 opacity-60' : 'border-blue-500/30 border-l-4 border-l-blue-500'
              }`}
            >
              <div className="flex flex-col lg:flex-row justify-between gap-8">
                <div className="space-y-6 flex-1">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className={`p-2 rounded-lg ${inq.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-600/10 text-blue-500'}`}>
                      {inq.status === 'resolved' ? <CheckCircle size={20} /> : <Clock size={20} />}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{inq.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1 font-medium"><Calendar size={12} /> {new Date(inq.createdAt).toLocaleDateString()}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-700" />
                        <span className="uppercase font-black tracking-tighter text-blue-400">{inq.status}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 bg-gray-950/50 p-6 rounded-2xl border border-gray-800/50">
                    <div className="flex items-center gap-3 text-gray-400 text-sm">
                      <Mail size={16} className="text-gray-600" />
                      <a href={`mailto:${inq.email}`} className="hover:text-blue-400 transition-colors font-bold">{inq.email}</a>
                    </div>
                    <div className="flex items-center gap-3 text-gray-400 text-sm">
                      <Building2 size={16} className="text-gray-600" />
                      <span className="font-bold">{inq.companyName || 'Private Inquiry'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-400 text-sm col-span-full">
                      <Package size={16} className="text-gray-600" />
                      <span className="text-blue-500 font-black uppercase tracking-tight">Product: {inq.product?.name || 'Deleted Product'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-400 text-sm col-span-full">
                      <Info size={16} className="text-gray-600" />
                      <span className="text-white font-bold italic">"{inq.subject}"</span>
                    </div>
                  </div>

                  <div className="p-6 bg-gray-800/30 rounded-2xl text-gray-300 text-sm leading-relaxed border-l-2 border-gray-700">
                    {inq.requirement}
                  </div>
                </div>

                <div className="flex lg:flex-col justify-end gap-3 shrink-0">
                  <a
                    href={`mailto:${inq.email}?subject=Response: ${inq.subject}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-2xl font-bold text-sm transition-all text-center flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
                  >
                    <Mail size={18} />
                    Reply
                  </a>
                  
                  {inq.status === 'pending' ? (
                    <button
                      onClick={() => handleUpdateStatus(inq._id, 'resolved')}
                      className="bg-emerald-600/10 hover:bg-emerald-600 text-emerald-500 hover:text-white border border-emerald-500/20 px-6 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={18} />
                      Resolve
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus(inq._id, 'pending')}
                      className="bg-yellow-600/10 hover:bg-yellow-600 text-yellow-500 hover:text-white border border-yellow-500/20 px-6 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                    >
                      <Clock size={18} />
                      Pending
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(inq._id)}
                    className="bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 px-6 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
