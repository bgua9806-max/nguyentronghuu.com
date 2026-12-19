import React, { useEffect, useRef, useState, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Menu, X, Facebook, Sun, Moon, ArrowUpRight, Phone, MessageCircle, Mail } from 'lucide-react';
import { SOCIAL_LINKS } from './constants';
import logoUrl from './assets/images/logo3.webp';

// Lazy-load Toaster off the critical path
const LazyToaster = React.lazy(() => import('react-hot-toast').then((m) => ({ default: m.Toaster })));

// Eager: Home (LCP page - must load instantly)
import Home from './pages/Home';

// Lazy-loaded pages (code splitting - only loads when navigated to)
const About = React.lazy(() => import('./pages/About'));
const Services = React.lazy(() => import('./pages/Services'));
const ServiceDetail = React.lazy(() => import('./pages/ServiceDetail'));
const Projects = React.lazy(() => import('./pages/Projects'));
const ProjectDetail = React.lazy(() => import('./pages/ProjectDetail'));
const BlogList = React.lazy(() => import('./pages/BlogList'));
const BlogPost = React.lazy(() => import('./pages/BlogPost'));
const Contact = React.lazy(() => import('./pages/Contact'));
const LegalPage = React.lazy(() => import('./pages/LegalPage'));
const MetaAds = React.lazy(() => import('./pages/MetaAds'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

// Lazy-loaded Admin Pages
const Login = React.lazy(() => import('./pages/admin/Login'));
const ResetPassword = React.lazy(() => import('./pages/admin/ResetPassword'));
const AdminLayout = React.lazy(() => import('./layouts/AdminLayout'));
const Dashboard = React.lazy(() => import('./pages/admin/Dashboard'));
const BlogManager = React.lazy(() => import('./pages/admin/BlogManager'));
const PostEditor = React.lazy(() => import('./pages/admin/PostEditor'));
const ProjectManager = React.lazy(() => import('./pages/admin/ProjectManager'));
const ProjectEditor = React.lazy(() => import('./pages/admin/ProjectEditor'));
const ServiceManager = React.lazy(() => import('./pages/admin/ServiceManager'));
const ServiceEditor = React.lazy(() => import('./pages/admin/ServiceEditor'));
const ContactManager = React.lazy(() => import('./pages/admin/ContactManager'));
const EmailSettings = React.lazy(() => import('./pages/admin/EmailSettings'));
const Settings = React.lazy(() => import('./pages/admin/Settings'));

function Layout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasPassedHeroCta, setHasPassedHeroCta] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const prevPathnameRef = useRef(location.pathname);

  useEffect(() => {
    const syncScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setIsScrolled(y > 12);
      setHasPassedHeroCta(y > 300);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [location.pathname]);

  const isContactPage = location.pathname === '/contact';
  const isMetaAdsPage = location.pathname === '/meta_ads';
  const isAdminRoute = location.pathname.startsWith('/admin');
  const phoneLink = SOCIAL_LINKS.find((link) => link.type === 'phone');
  const zaloLink = SOCIAL_LINKS.find((link) => link.name === 'Zalo');
  const showMobileContactBar = hasPassedHeroCta && !isContactPage && !isMetaAdsPage && !isMobileMenuOpen;
  const navLinkTone = isContactPage ? 'hover:text-white' : 'hover:text-zinc-950 dark:hover:text-white';
  const activeNavTone = isContactPage ? 'text-white' : 'text-zinc-950 dark:text-white';
  const navUnderlineTone = isContactPage ? 'bg-amber-400' : 'bg-zinc-900 dark:bg-amber-400';

  // Scroll to top only on actual route transitions (avoids forced reflow on initial mount)
  useEffect(() => {
    if (prevPathnameRef.current === location.pathname) return;
    prevPathnameRef.current = location.pathname;
    if ((window as any).lenis) {
      (window as any).lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Lazily initialize Lenis Smooth Scroll on idle desktop fine-pointer devices only
  useEffect(() => {
    if (isAdminRoute) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let isCancelled = false;
    let rafId: number | null = null;
    let lenisInstance: any = null;
    let idleHandle: number | null = null;

    const initLenis = async () => {
      try {
        const { default: Lenis } = await import('lenis');
        if (isCancelled) return;
        lenisInstance = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
          wheelMultiplier: 1.05,
        });

        lenisInstance.on('scroll', ({ scroll }: { scroll: number }) => {
          setIsScrolled(scroll > 12);
          setHasPassedHeroCta(scroll > 300);
        });

        const raf = (time: number) => {
          lenisInstance.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
        (window as any).lenis = lenisInstance;
      } catch (e) {
        console.warn('Lenis initialization skipped:', e);
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(() => { void initLenis(); }, { timeout: 2000 });
    } else {
      idleHandle = window.setTimeout(() => { void initLenis(); }, 1500);
    }

    return () => {
      isCancelled = true;
      if (idleHandle !== null) {
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleHandle);
        } else {
          window.clearTimeout(idleHandle);
        }
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (lenisInstance) {
        lenisInstance.destroy();
        (window as any).lenis = null;
      }
    };
  }, [isAdminRoute]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark' || saved === 'light') return saved;
      }
    } catch (e) {
      console.warn('Failed to access localStorage:', e);
    }
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    try {
      const root = window.document.documentElement;
      const useLightNavChrome = theme === 'dark' || isMobileMenuOpen || isContactPage;

  if (isAdminRoute) {
        root.classList.remove('dark');
        return;
      }
      if (theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    } catch (e) {
      console.warn('Failed to update theme classes:', e);
    }
  }, [theme, isAdminRoute]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem('theme')) {
          setTheme(e.matches ? 'dark' : 'light');
        }
      } catch {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      localStorage.setItem('theme', nextTheme);
    } catch (e) {
      console.warn('Failed to save theme to localStorage:', e);
    }
  };

  const useLightNavChrome = theme === 'dark' || isMobileMenuOpen || isContactPage;

  if (isAdminRoute) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-6 h-6 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" /></div>}>
        <Routes location={location}>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin/reset-password" element={<ResetPassword />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="posts" element={<BlogManager />} />
            <Route path="posts/new" element={<PostEditor />} />
            <Route path="posts/edit/:id" element={<PostEditor />} />
            <Route path="projects" element={<ProjectManager />} />
            <Route path="projects/new" element={<ProjectEditor />} />
            <Route path="projects/edit/:id" element={<ProjectEditor />} />
            <Route path="services" element={<ServiceManager />} />
            <Route path="services/new" element={<ServiceEditor />} />
            <Route path="services/edit/:id" element={<ServiceEditor />} />
            <Route path="contacts" element={<ContactManager />} />
            <Route path="email" element={<EmailSettings />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col w-full max-w-full ${!isContactPage && !isMetaAdsPage ? 'pb-24 md:pb-0' : ''}`}>
      {/* Navigation — Always-shielded edge-to-edge editorial glass bar (zero top/side text peek-through at any scroll offset) */}
      {!isMetaAdsPage && (
        <nav
          className={`fixed inset-x-0 top-0 z-50 backdrop-blur-xl transition-colors duration-300 ${
            isMobileMenuOpen
              ? 'border-b border-transparent bg-transparent'
              : isContactPage
                ? isScrolled
                  ? 'border-b border-zinc-800 bg-zinc-950/95 shadow-lg shadow-black/30'
                  : 'border-b border-transparent bg-zinc-900/95'
                : isScrolled
                  ? 'border-b border-zinc-200/80 dark:border-zinc-800/85 bg-[#FAFAFA]/95 dark:bg-zinc-950/95 shadow-sm shadow-zinc-950/5'
                  : 'border-b border-transparent bg-[#FAFAFA]/95 dark:bg-zinc-950/95'
          }`}
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <div
            className={`relative z-50 mx-auto flex w-full max-w-6xl items-center justify-between px-5 sm:px-6 md:px-12 transition-[height] duration-300 ${
              isScrolled ? 'h-[60px] md:h-16' : 'h-[68px] md:h-20'
            }`}
          >
            <Link to="/" className="flex items-center z-50 group h-full py-1">
              <img 
                src={logoUrl} 
                alt="Hữu Logo" 
                width="152"
                height="38"
                decoding="async"
                className="h-[34px] w-[136px] sm:h-[38px] sm:w-[152px] object-contain transition-transform duration-300 transform group-hover:scale-[1.02] origin-left" 
                style={{
                  filter: useLightNavChrome ? 'invert(1) brightness(1.5)' : 'contrast(1.05)',
                  mixBlendMode: useLightNavChrome ? 'screen' : 'multiply'
                }}
              />
            </Link>
            <div className={`hidden md:flex items-center gap-6 text-sm font-medium ${isContactPage ? 'text-zinc-300' : 'text-zinc-600 dark:text-zinc-400'}`}>
              <Link to="/about" className={`relative group transition-colors py-1 ${navLinkTone} ${location.pathname === '/about' ? activeNavTone : ''}`}>
                <span>Giới thiệu</span>
                <span className={`absolute bottom-0 left-0 h-[1.5px] ${navUnderlineTone} transition-all duration-300 ${location.pathname === '/about' ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
              </Link>
              <Link to="/services" className={`relative group transition-colors py-1 ${navLinkTone} ${location.pathname.startsWith('/services') ? activeNavTone : ''}`}>
                <span>Dịch vụ</span>
                <span className={`absolute bottom-0 left-0 h-[1.5px] ${navUnderlineTone} transition-all duration-300 ${location.pathname.startsWith('/services') ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
              </Link>
              <Link to="/projects" className={`relative group transition-colors py-1 ${navLinkTone} ${location.pathname.startsWith('/projects') ? activeNavTone : ''}`}>
                <span>Dự án</span>
                <span className={`absolute bottom-0 left-0 h-[1.5px] ${navUnderlineTone} transition-all duration-300 ${location.pathname.startsWith('/projects') ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
              </Link>
              <Link to="/blog" className={`relative group transition-colors py-1 ${navLinkTone} ${location.pathname.startsWith('/blog') ? activeNavTone : ''}`}>
                <span>Bài viết</span>
                <span className={`absolute bottom-0 left-0 h-[1.5px] ${navUnderlineTone} transition-all duration-300 ${location.pathname.startsWith('/blog') ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
              </Link>
              <Link
                to="/contact"
                className={`group inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 ${
                  isContactPage
                    ? 'bg-amber-400 text-zinc-950 hover:bg-white'
                    : 'bg-zinc-950 text-white shadow-sm hover:bg-amber-500 hover:text-zinc-950 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400'
                } ${location.pathname === '/contact' ? 'ring-2 ring-amber-400/60 ring-offset-2 ring-offset-zinc-950' : ''}`}
              >
                <span>Nhận tư vấn</span>
                <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              
              <button 
                onClick={toggleTheme}
                className={`flex h-9 w-9 items-center justify-center ml-1 rounded-full border transition-colors cursor-pointer ${
                  isContactPage
                    ? 'border-white/20 text-amber-300 hover:bg-white/10 hover:text-white'
                    : 'border-zinc-200/80 dark:border-zinc-700 bg-zinc-100/80 dark:bg-zinc-800/90 text-zinc-700 dark:text-amber-400 hover:text-zinc-950 dark:hover:text-amber-300'
                }`}
                aria-label={theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
                aria-pressed={theme === 'dark'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            </div>

            <div className="flex items-center gap-1 md:hidden">
              <button 
                onClick={toggleTheme}
                className={`flex min-h-11 min-w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isMobileMenuOpen || isContactPage ? 'text-amber-300 hover:text-white' : 'text-zinc-700 dark:text-amber-400 hover:text-zinc-950 dark:hover:text-amber-300'
                }`}
                aria-label={theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
                aria-pressed={theme === 'dark'}
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button 
                className="flex min-h-11 min-w-11 items-center justify-center -mr-2 rounded-full"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? (
                   <X size={24} className="text-white" />
                ) : (
                   <Menu size={24} className={isContactPage ? 'text-white' : 'text-zinc-900 dark:text-white'} />
                )}
              </button>
            </div>
          </div>

        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-zinc-950/95 backdrop-blur-xl flex flex-col justify-between pt-32 pb-12 px-8 overflow-y-auto md:hidden animate-fade-in">
            <div className="flex flex-col mt-4">
              {[
                { path: '/', label: 'Trang chủ', num: '01' },
                { path: '/about', label: 'Giới thiệu', num: '02' },
                { path: '/services', label: 'Dịch vụ', num: '03' },
                { path: '/projects', label: 'Dự án', num: '04' },
                { path: '/blog', label: 'Bài viết', num: '05' },
              ].map((item) => (
                <div
                  key={item.num}
                  className="border-b border-white/10 last:border-0"
                >
                  <Link
                    to={item.path}
                    className="py-5 flex items-baseline justify-between group"
                  >
                    <span className="text-3xl sm:text-4xl font-serif text-white group-hover:text-amber-500 transition-colors">
                      {item.label}
                    </span>
                    <span className="text-xs sm:text-sm font-mono text-zinc-600 group-hover:text-amber-500/50 transition-colors">
                      {item.num}
                    </span>
                  </Link>
                </div>
              ))}

              <div className="pt-8">
                <Link
                  to="/contact"
                  className="group flex min-h-14 w-full items-center justify-between rounded-full bg-amber-400 px-6 py-4 text-zinc-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                >
                  <span className="text-base font-semibold">Nhận tư vấn dự án</span>
                  <ArrowUpRight size={20} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
      )}

      <main className="flex-1">
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-6 h-6 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" /></div>}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<LegalPage variant="privacy" />} />
            <Route path="/terms" element={<LegalPage variant="terms" />} />
            <Route path="/editorial-policy" element={<LegalPage variant="editorial" />} />
            <Route path="/meta_ads" element={<MetaAds />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      {!isContactPage && !isMetaAdsPage && (
        <footer className="cv-section bg-white pt-16 pb-8 border-t border-zinc-200">
          <div className="max-w-6xl mx-auto px-6 md:px-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 mb-16">
              <div className="md:col-span-4">
                <div className="mb-6 -ml-2">
                  <img 
                    src={logoUrl} 
                    alt="Hữu Logo" 
                    width="162"
                    height="40"
                    loading="lazy"
                    decoding="async"
                    className="h-10 w-auto object-contain origin-left" 
                    style={{ 
                      filter: theme === 'dark' ? 'invert(1) brightness(1.5)' : 'contrast(1.05)', 
                      mixBlendMode: theme === 'dark' ? 'screen' : 'multiply' 
                    }} 
                  />
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed mb-6 pr-4">
                  Mình chuyên tư vấn và triển khai xây dựng hệ thống phần mềm, phát triển Web, App và tự động hóa AI, giúp doanh nghiệp tối ưu hóa quy trình và tăng trưởng bền vững.
                </p>
                <div className="flex gap-3">
                  <a href="https://www.facebook.com/nguyen.trong.huu.838820/?locale=vi_VN" target="_blank" rel="noopener noreferrer" aria-label="Facebook của Nguyễn Trọng Hữu" className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/90 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors group">
                    <Facebook size={18} className="text-zinc-600 dark:text-zinc-300 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors" />
                  </a>
                  <a href="https://zalo.me/0845555851" target="_blank" rel="noopener noreferrer" aria-label="Zalo của Nguyễn Trọng Hữu" className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/90 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors group">
                    <MessageCircle size={18} className="text-zinc-600 dark:text-zinc-300 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors" />
                  </a>
                  <a href="mailto:nguyentronghuu1905@gmail.com" aria-label="Gửi email cho Nguyễn Trọng Hữu" className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/90 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors group">
                    <Mail size={18} className="text-zinc-600 dark:text-zinc-300 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors" />
                  </a>
                </div>
              </div>

              <div className="md:col-span-2">
                <h4 className="text-zinc-900 font-bold mb-6 tracking-wide text-sm">GIỚI THIỆU</h4>
                <ul className="space-y-3 text-sm text-zinc-600">
                  <li><Link to="/about" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Về tôi</Link></li>
                  <li><Link to="/services" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Dịch vụ</Link></li>
                  <li><Link to="/projects" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Dự án</Link></li>
                  <li><Link to="/blog" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Bài viết</Link></li>
                </ul>
              </div>

              <div className="md:col-span-2">
                <h4 className="text-zinc-900 font-bold mb-6 tracking-wide text-sm">CHÍNH SÁCH</h4>
                <ul className="space-y-3 text-sm text-zinc-600">
                  <li><Link to="/terms" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Điều khoản sử dụng</Link></li>
                  <li><Link to="/privacy" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Chính sách bảo mật</Link></li>
                  <li><Link to="/editorial-policy" className="hover:text-zinc-900 dark:hover:text-amber-400 transition-colors">Nguyên tắc biên tập</Link></li>
                </ul>
              </div>

              <div className="md:col-span-4">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-600 dark:text-zinc-400">Bắt đầu dự án</p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600">Chia sẻ bài toán để nhận đề xuất hướng triển khai phù hợp.</p>
                  <Link to="/contact" className="group mt-5 flex min-h-11 items-center justify-between rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-amber-500 hover:text-zinc-950 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400">
                    <span>Nhận tư vấn</span>
                    <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-zinc-200 text-xs md:text-sm text-zinc-600 dark:text-zinc-400 text-center">
              © {new Date().getFullYear()} Nguyễn Trọng Hữu. Mọi quyền được bảo lưu.
            </div>
          </div>
        </footer>
      )}

      {showMobileContactBar && (
        <aside
          className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200/85 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl md:hidden animate-fade-in"
          style={{
            paddingTop: '0.5rem',
            paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom, 0px))',
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))',
          }}
          aria-label="Liên hệ nhanh"
        >
          <div className="mx-auto grid max-w-lg grid-cols-[0.8fr_0.8fr_1.4fr] items-stretch gap-1.5">
            {phoneLink && (
              <a
                href={phoneLink.url}
                className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                aria-label={`Gọi ${phoneLink.name}`}
              >
                <Phone size={17} strokeWidth={1.8} />
                <span>Gọi điện</span>
              </a>
            )}
            {zaloLink && (
              <a
                href={zaloLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                aria-label="Nhắn tin qua Zalo"
              >
                <MessageCircle size={17} strokeWidth={1.8} />
                <span>Zalo</span>
              </a>
            )}
            <Link
              to="/contact"
              className="group flex min-h-11 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-3 text-xs font-semibold text-white transition-colors hover:bg-amber-500 hover:text-zinc-950 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <span>Nhận tư vấn</span>
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}

function DeferredToaster() {
  const [showToaster, setShowToaster] = useState(false);

  useEffect(() => {
    const events = ['pointerdown', 'keydown', 'touchstart'] as const;
    const enable = () => {
      setShowToaster(true);
      events.forEach((evt) => window.removeEventListener(evt, enable));
    };
    events.forEach((evt) => window.addEventListener(evt, enable, { once: true, passive: true }));
    return () => {
      events.forEach((evt) => window.removeEventListener(evt, enable));
    };
  }, []);

  if (!showToaster) return null;

  return (
    <Suspense fallback={null}>
      <LazyToaster
        position="bottom-right"
        toastOptions={{
          className: 'text-sm font-medium rounded-xl border border-zinc-200 shadow-xl shadow-black/5',
          style: {
            background: '#fff',
            color: '#09090b',
          },
        }}
      />
    </Suspense>
  );
}

export default function App() {
  return (
    <Router>
      <DeferredToaster />
      <Layout />
    </Router>
  );
}
