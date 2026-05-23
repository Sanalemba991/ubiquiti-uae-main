'use client';
import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X, MapPin, Mail, Phone, ChevronRight, Package } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';

interface SubCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: { url: string; public_id: string };
  order: number;
  category: string;
}

interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: { url: string; public_id: string };
  order: number;
  subCategories?: SubCategory[];
}

interface NavLink {
  label: string;
  slug: string;
  href: string;
}

export default function UniFiNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [navLinks, setNavLinks] = useState<NavLink[]>([
    { label: 'About', slug: 'about', href: '/about' },
    { label: 'Solutions', slug: 'solutions', href: '/solution' },
    { label: 'Contact Us', slug: 'contact', href: '/contact' },
  ]);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const productHoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingCategories(true);
        console.log('Fetching categories...');

        // Fetch categories
        const categoriesRes = await fetch('/api/category');
        console.log('Categories response status:', categoriesRes.status);

        if (!categoriesRes.ok) {
          throw new Error(`Failed to fetch categories: ${categoriesRes.status}`);
        }

        const categoriesData = await categoriesRes.json();
        console.log('Categories data received:', categoriesData);

        // Handle different response formats
        let categoriesArray: any[] = [];
        if (Array.isArray(categoriesData)) {
          categoriesArray = categoriesData;
        } else if (categoriesData.categories && Array.isArray(categoriesData.categories)) {
          categoriesArray = categoriesData.categories;
        } else if (categoriesData.data && Array.isArray(categoriesData.data)) {
          categoriesArray = categoriesData.data;
        } else if (categoriesData.success && Array.isArray(categoriesData.data)) {
          categoriesArray = categoriesData.data;
        } else {
          console.error('Unexpected categories data format:', categoriesData);
          setCategories([]);
          setIsLoadingCategories(false);
          return;
        }

        // Fetch subcategories
        let subCategoriesArray: any[] = [];
        try {
          const subCategoriesRes = await fetch('/api/subcategory');
          if (subCategoriesRes.ok) {
            const subCategoriesData = await subCategoriesRes.json();
            console.log('Subcategories data received:', subCategoriesData);

            if (Array.isArray(subCategoriesData)) {
              subCategoriesArray = subCategoriesData;
            } else if (subCategoriesData.data && Array.isArray(subCategoriesData.data)) {
              subCategoriesArray = subCategoriesData.data;
            } else if (subCategoriesData.success && Array.isArray(subCategoriesData.data)) {
              subCategoriesArray = subCategoriesData.data;
            } else if (subCategoriesData.subcategories && Array.isArray(subCategoriesData.subcategories)) {
              subCategoriesArray = subCategoriesData.subcategories;
            }
          }
        } catch (subError) {
          console.error('Error fetching subcategories:', subError);
        }

        // Associate subcategories with their parent categories
        // We use the spread operator to ensure we copy all fields including 'image'
        const catsWithSub = categoriesArray.map((cat: any) => ({
          ...cat, // Preserves image, name, slug, etc.
          subCategories: subCategoriesArray.filter((sub: any) => {
            // Check if subcategory belongs to this category
            if (typeof sub.category === 'object' && sub.category !== null) {
              const categoryObj = sub.category as any;
              return categoryObj._id === cat._id || categoryObj.slug === cat.slug;
            }
            return sub.category === cat._id || sub.category === cat.slug || sub.categoryId === cat._id;
          })
        }));

        // Sort categories by order if needed
        const sortedCats = catsWithSub.sort((a: Category, b: Category) => (a.order || 0) - (b.order || 0));
        console.log('Final categories with subcategories:', sortedCats);
        setCategories(sortedCats);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories([]);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
        setOpenDropdown(null);
        setHoveredProduct(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const shouldShowWhiteBg = isScrolled || isHovered || isMobileMenuOpen;
  const isAnyDropdownOpen = openDropdown !== null || hoveredProduct !== null;

  // Updated route builders with /products prefix
  const buildCategoryHref = (cat: Category) => {
    return `/products/${cat.slug}`;
  };

  const buildSubCategoryHref = (cat: Category, sub: SubCategory) => {
    return `/products/${cat.slug}/${sub.slug}`;
  };

  const handleNavigation = (href: string) => {
    router.push(href);
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
    setHoveredProduct(null);
  };

  const handleActionClick = (type: string) => {
    switch (type) {
      case 'location':
        window.open('https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d185.85699190367959!2d55.30896546588453!3d25.27341693672885!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f5d48ffab5a65%3A0x8c2898929d4589f7!2sLovosis%20Technology%20L.L.C!5e1!3m2!1sen!2sin!4v1764833527855!5m2!1sen!2sin', '_blank');
        break;
      case 'email':
        window.location.href = 'mailto:sales@ubiquiti-uae.com';
        break;
      case 'call':
        window.location.href = 'tel:+9710509664956';
        break;
      default:
        break;
    }
    setIsMobileMenuOpen(false);
  };

  const isActivePath = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const isCategoryActive = (catSlug: string) => {
    const productPath = `/products/${catSlug}`;
    if (pathname === productPath) return true;
    if (pathname.startsWith(`${productPath}/`)) return true;
    return false;
  };

  const handleProductsMouseEnter = () => {
    if (productHoverTimeoutRef.current) {
      clearTimeout(productHoverTimeoutRef.current);
    }
    setHoveredProduct('products');
  };

  const handleProductsMouseLeave = () => {
    productHoverTimeoutRef.current = setTimeout(() => {
      setHoveredProduct(null);
    }, 300);
  };

  const handleCategoryMouseEnter = (categoryId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setOpenDropdown(categoryId);
  };

  const handleCategoryMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 300);
  };

  const actionItems = [
    { icon: MapPin, label: 'Location', type: 'location', description: 'Find us' },
    { icon: Mail, label: 'Email', type: 'email', description: 'sales@ubiquiti-uae.com' },
    { icon: Phone, label: 'Call', type: 'call', description: '+971 050 966 4956' },
  ];

  // Show loading state
  if (isLoadingCategories) {
    return (
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white shadow-md`}>
        <div className="max-w-full mx-auto px-4 2xl:px-8">
          <div className="hidden lg:flex items-center justify-between h-14">
            <div className="flex items-center gap-4">
              <div className="w-[120px] h-10 bg-gray-200 animate-pulse rounded"></div>
              <div className="w-20 h-8 bg-gray-200 animate-pulse rounded"></div>
              <div className="w-20 h-8 bg-gray-200 animate-pulse rounded"></div>
            </div>
          </div>
          <div className="lg:hidden flex items-center justify-between h-14">
            <div className="w-[120px] h-10 bg-gray-200 animate-pulse rounded"></div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${shouldShowWhiteBg ? 'bg-white shadow-md' : 'bg-transparent'
          }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="max-w-full mx-auto px-4 2xl:px-8">
          {/* Desktop Navbar */}
          <div className="hidden lg:flex items-center justify-between h-14">
            {/* Left Section - Logo and Nav Items */}
            <div className="flex items-center gap-4 2xl:gap-6 flex-1 min-w-0">
              <button
                onClick={() => handleNavigation('/')}
                className={`text-xl font-bold transition-colors cursor-pointer flex-shrink-0 ${shouldShowWhiteBg ? 'text-gray-900' : 'text-white'
                  }`}
              >
                <Image src="/logoua.png" alt="Ubiquiti UAE" width={120} height={40} />
              </button>

              <div className="flex items-center gap-0.5 2xl:gap-1 flex-wrap">
                <button
                  onClick={() => handleNavigation('/')}
                  className={`text-xs lg:text-sm font-medium transition-colors cursor-pointer rounded-lg px-2 lg:px-3 2xl:px-4 py-2 whitespace-nowrap
                    ${shouldShowWhiteBg
                      ? isActivePath('/')
                        ? 'bg-gray-100 text-blue-600'
                        : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100'
                      : isActivePath('/')
                        ? 'bg-gray-200/20 text-blue-400'
                        : 'text-white hover:text-blue-400 hover:bg-white/10'
                    }`}
                >
                  Home
                </button>

                {/* Products Dropdown - Main trigger for all categories */}
                {categories.length > 0 && (
                  <div
                    className="relative"
                    onMouseEnter={handleProductsMouseEnter}
                    onMouseLeave={handleProductsMouseLeave}
                  >
                    <button
                      className={`text-xs lg:text-sm font-medium transition-colors cursor-pointer rounded-lg px-2 lg:px-3 2xl:px-4 py-2 flex items-center gap-1 whitespace-nowrap
                        ${shouldShowWhiteBg
                          ? hoveredProduct === 'products'
                            ? 'bg-gray-100 text-blue-600'
                            : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100'
                          : hoveredProduct === 'products'
                            ? 'bg-gray-200/20 text-blue-400'
                            : 'text-white hover:text-blue-400 hover:bg-white/10'
                        }`}
                    >

                      <span>Products</span>

                    </button>

                    {/* Products Mega Dropdown */}
                    {hoveredProduct === 'products' && categories.length > 0 && (
                      <div
                        className="fixed left-0 right-0 top-[64px] z-50 bg-white shadow-2xl border-t border-gray-100 transition-all duration-300 animate-in fade-in slide-in-from-top-2"
                        onMouseEnter={handleProductsMouseEnter}
                        onMouseLeave={handleProductsMouseLeave}
                      >
                        <div className="max-w-7xl mx-auto px-8 py-6">
                          {categories.length === 0 ? (
                            <div className="text-center py-12">
                              <p className="text-gray-500">No categories available</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-10">
                              {categories.map((category) => (
                                <button
                                  key={category._id}
                                  onClick={() => handleNavigation(buildCategoryHref(category))}
                                  className="group flex flex-col items-center text-center"
                                >
                                  {/* Image Container */}
                                  <div className="relative w-full h-24 mb-3 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                                    {(category.image && (typeof category.image === 'string' ? category.image : category.image?.url)) ? (
                                      <img
                                        src={typeof category.image === 'string' ? category.image : category.image?.url}
                                        alt={category.name}
                                        className="max-w-full max-h-full object-contain drop-shadow-lg"
                                        onError={(e) => {
                                          const target = e.target as HTMLImageElement;
                                          target.style.display = 'none';
                                          const parent = target.parentElement;
                                          if (parent) {
                                            const icon = parent.querySelector('.fallback-icon');
                                            if (icon) (icon as HTMLElement).style.display = 'flex';
                                          }
                                        }}
                                      />
                                    ) : (
                                      <Package className="w-10 h-10 text-gray-200" />
                                    )}
                                    <div className="fallback-icon hidden items-center justify-center w-full h-full">
                                      <Package className="w-10 h-10 text-gray-200" />
                                    </div>
                                  </div>

                                  {/* Text Content */}
                                  <div className="space-y-1">
                                    <h4 className="font-bold text-gray-950 group-hover:text-blue-600 transition-colors text-sm tracking-tight">
                                      {category.name}
                                    </h4>
                                    <p className="text-[10px] text-gray-500 leading-tight max-w-[140px] mx-auto line-clamp-2 font-medium">
                                      {category.description || `Scalable IT solutions for ${category.name}.`}
                                    </p>
                                  </div>

                                  {/* Action/Badge */}
                                 
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Individual Category Dropdowns */}


                {navLinks.map((link) => (
                  <button
                    key={link.slug}
                    onClick={() => handleNavigation(link.href)}
                    className={`text-xs lg:text-sm font-medium transition-colors cursor-pointer rounded-lg px-2 lg:px-3 2xl:px-4 py-2 whitespace-nowrap
                      ${shouldShowWhiteBg
                        ? isActivePath(link.href)
                          ? 'bg-gray-100 text-blue-600'
                          : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100'
                        : isActivePath(link.href)
                          ? 'bg-gray-200/20 text-blue-400'
                          : 'text-white hover:text-blue-400 hover:bg-white/10'
                      }`}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Section - Action Icons */}
            <div className={`flex items-center gap-3 2xl:gap-4 transition-all duration-200 flex-shrink-0 ${isAnyDropdownOpen || isMobileMenuOpen
              ? 'opacity-0 invisible scale-95'
              : 'opacity-100 visible scale-100'
              }`}>
              {actionItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => handleActionClick(item.type)}
                    className={`p-2 transition-all duration-200 cursor-pointer rounded-lg ${shouldShowWhiteBg
                      ? 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                      : 'text-white hover:text-blue-400 hover:bg-blue-500/10'
                      }`}
                    title={item.label}
                  >
                    <IconComponent className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile & Tablet Header */}
          <div className="lg:hidden flex items-center justify-between h-14">
            <button
              onClick={() => handleNavigation('/')}
              className={`text-lg font-bold transition-colors cursor-pointer ${shouldShowWhiteBg ? 'text-gray-900' : 'text-white'
                }`}
            >
              <Image src="/logoua.png" alt="Ubiquiti UAE" width={120} height={40} />
            </button>

            <button
              className={`p-2 transition-colors rounded-lg cursor-pointer ${shouldShowWhiteBg
                ? 'text-gray-700 hover:bg-gray-100'
                : 'text-white hover:bg-white/10'
                }`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-gradient-to-b from-white to-gray-50/50 border-t border-gray-200 shadow-2xl">
            <div
              ref={mobileMenuRef}
              className="max-h-[calc(100vh-56px)] overflow-y-auto"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: '#CBD5E1 #F1F5F9',
                WebkitOverflowScrolling: 'touch'
              }}
            >
              <div className="px-4 py-2">
                {/* Home */}
                <button
                  onClick={() => handleNavigation('/')}
                  className={`w-full flex items-center justify-between px-4 py-3.5 font-medium text-sm rounded-xl mb-1 transition-all duration-200 ${isActivePath('/')
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'text-gray-900 hover:bg-white active:bg-gray-100'
                    }`}
                >
                  <span>Home</span>
                  {isActivePath('/') && <ChevronRight className="w-4 h-4" />}
                </button>

                {/* Products Section in Mobile */}
                {categories.length > 0 && (
                  <div className="mb-1">
                    <button
                      onClick={() => setOpenDropdown(openDropdown === 'products-mobile' ? null : 'products-mobile')}
                      className={`w-full flex items-center justify-between px-4 py-3.5 font-medium text-sm rounded-xl transition-all duration-200 ${openDropdown === 'products-mobile'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-900 hover:bg-white active:bg-gray-100'
                        }`}
                    >
                      <div className="flex items-center gap-2">

                        <span>Products</span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${openDropdown === 'products-mobile' ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {/* Mobile Products Dropdown - Shows all categories */}
                    {openDropdown === 'products-mobile' && (
                      <div className="mt-2 mb-3 px-2">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-3 overflow-hidden">
                          <div className="flex flex-col gap-2">
                            {categories.map((cat) => (
                              <div key={cat._id}>
                                <button
                                  onClick={() => {
                                    if (cat.subCategories && cat.subCategories.length > 0) {
                                      setOpenDropdown(openDropdown === cat._id ? null : cat._id);
                                    } else {
                                      handleNavigation(buildCategoryHref(cat));
                                    }
                                  }}
                                  className={`w-full flex items-center justify-between px-4 py-3 text-sm rounded-xl transition-all duration-200 ${isCategoryActive(cat.slug)
                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                    : 'text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                  <div className="flex items-center gap-3">
                                    {cat.image && (
                                      <img
                                        src={typeof cat.image === 'string' ? cat.image : cat.image?.url}
                                        alt={cat.name}
                                        className="w-8 h-8 object-contain"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                      />
                                    )}
                                    <span>{cat.name}</span>
                                  </div>
                                  {cat.subCategories && cat.subCategories.length > 0 && (
                                    <ChevronDown
                                      className={`w-4 h-4 transition-transform duration-300 ${openDropdown === cat._id ? 'rotate-180' : ''
                                        }`}
                                    />
                                  )}
                                </button>

                                {/* Mobile Subcategories */}
                                {cat.subCategories && cat.subCategories.length > 0 && openDropdown === cat._id && (
                                  <div className="mt-2 ml-4 pl-4 border-l-2 border-blue-200">
                                    {cat.subCategories.map((subCat) => (
                                      <button
                                        key={subCat._id}
                                        onClick={() => handleNavigation(buildSubCategoryHref(cat, subCat))}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm rounded-xl transition-all duration-200 text-gray-700 hover:bg-gray-50"
                                      >
                                        <div className="w-6 h-6 flex-shrink-0 bg-gray-50 rounded-md overflow-hidden flex items-center justify-center">
                                          {(subCat.image && (typeof subCat.image === 'string' ? subCat.image : subCat.image?.url)) ? (
                                            <img
                                              src={typeof subCat.image === 'string' ? subCat.image : subCat.image?.url}
                                              alt={subCat.name}
                                              className="w-full h-full object-contain"
                                              onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.style.display = 'none';
                                                const parent = target.parentElement;
                                                if (parent) {
                                                  const icon = parent.querySelector('.fallback-icon');
                                                  if (icon) (icon as HTMLElement).style.display = 'flex';
                                                }
                                              }}
                                            />
                                          ) : (
                                            <Package className="w-4 h-4 text-gray-300" />
                                          )}
                                          <div className="fallback-icon hidden items-center justify-center w-full h-full">
                                            <Package className="w-4 h-4 text-gray-300" />
                                          </div>
                                        </div>
                                        <span>{subCat.name}</span>
                                        <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Nav Links */}
                {navLinks.map((link) => (
                  <button
                    key={link.slug}
                    onClick={() => handleNavigation(link.href)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 font-medium text-sm rounded-xl mb-1 transition-all duration-200 ${isActivePath(link.href)
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : 'text-gray-900 hover:bg-white active:bg-gray-100'
                      }`}
                  >
                    <span>{link.label}</span>
                    {isActivePath(link.href) && <ChevronRight className="w-4 h-4" />}
                  </button>
                ))}
              </div>

              {/* Mobile Action Items */}
              <div className="bg-gradient-to-br from-blue-50 via-indigo-50/40 to-purple-50/30 px-4 py-6 mt-4 border-t border-gray-200">
                <div className="mb-4">
                  <h3 className="text-base font-medium text-gray-900 mb-1">Get in Touch</h3>
                  <p className="text-xs text-gray-600">We're here to help you anytime</p>
                </div>

                <div className="space-y-2.5">
                  {actionItems.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() => handleActionClick(item.type)}
                        className="group w-full flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-xl active:scale-[0.98] transition-all duration-200"
                      >
                        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-xl group-hover:shadow-blue-500/40 transition-all duration-200">
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 text-left">
                          <div className="text-sm font-medium text-gray-900 mb-0.5">{item.label}</div>
                          <div className="text-xs text-gray-600">{item.description}</div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 top-14 transition-opacity duration-300"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setOpenDropdown(null);
            setHoveredProduct(null);
          }}
        />
      )}

      {/* Style definitions */}
      <style jsx global>{`
        @media (max-width: 1024px) and (max-height: 1366px) {
          nav button span,
          nav button {
            font-size: 0.65rem !important;
          }
          
          nav .text-xs {
            font-size: 0.60rem;
          }
          
          nav .text-sm {
            font-size: 0.65rem;
          }
        }
        
        @media (max-width: 1024px) {
          .overflow-y-auto {
            -webkit-overflow-scrolling: touch;
          }
        }

        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </>
  );
}