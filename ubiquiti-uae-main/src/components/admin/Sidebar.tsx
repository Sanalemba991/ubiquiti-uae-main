'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Tags, 
  Layers, 
  Package, 
  MessageSquare, 
  Mail, 
  LogOut 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Categories', href: '/admin/categories', icon: Tags },
  { name: 'Subcategories', href: '/admin/subcategories', icon: Layers },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Inquiries', href: '/admin/inquiries', icon: MessageSquare },
  { name: 'Messages', href: '/admin/messages', icon: Mail },
];

export default function Sidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    // Implement logout logic (clear cookie)
    document.cookie = "admin_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    window.location.href = '/admin/login';
  };

  return (
    <div className="flex flex-col w-64 bg-gray-900 h-screen text-white fixed left-0 top-0">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-2xl font-bold tracking-tight text-blue-500">Admin Panel</h1>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-semibold">Ubiquiti UAE</p>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <Icon size={20} className={cn(
                "transition-colors",
                isActive ? "text-white" : "text-gray-500 group-hover:text-blue-400"
              )} />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-gray-400 hover:bg-red-900/20 hover:text-red-400 rounded-lg transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
