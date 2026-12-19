import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { FALLBACK_FEATURED_PROJECTS, FALLBACK_LATEST_POSTS } from '../constants';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import homeAiWorkflowPortrait from '../assets/images/home-ai-workflow-portrait.webp';
import { optimizeImageUrl } from '../lib/imageUtils';

const FALLBACK_READING_MINUTES = new Map<string, number>(
  FALLBACK_LATEST_POSTS.map((p) => [p.slug, p.reading_minutes])
);

const getReadingMinutes = (post: { slug?: string; reading_minutes?: number; content?: string }) => {
  if (post.reading_minutes) return post.reading_minutes;
  if (post.slug && FALLBACK_READING_MINUTES.has(post.slug)) {
    return FALLBACK_READING_MINUTES.get(post.slug)!;
  }
  if (post.content) {
    const words = String(post.content).replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 220));
  }
  return 6;
};

export default function Home() {
  const [latestPosts, setLatestPosts] = useState<any[]>(FALLBACK_LATEST_POSTS);
  const [featuredProjects, setFeaturedProjects] = useState<any[]>(FALLBACK_FEATURED_PROJECTS);

  useEffect(() => {
    let cancelled = false;
    let hasFetched = false;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const interactionEvents = ['scroll', 'pointerdown', 'touchstart', 'keydown'] as const;

    const removeInteractionListeners = () => {
      interactionEvents.forEach((evt) => window.removeEventListener(evt, onFirstInteraction));
    };

    const fetchHomepageData = async () => {
      if (hasFetched || cancelled) return;
      hasFetched = true;
      removeInteractionListeners();

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      if (!supabaseUrl || !supabaseKey) return;

      try {
        const headers = {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        };
        const [postsRes, projectsRes] = await Promise.all([
          fetch(
            `${supabaseUrl}/rest/v1/posts?select=id,title,slug,category,cover_image,created_at&status=eq.published&order=created_at.desc&limit=3`,
            { headers }
          ),
          fetch(
            `${supabaseUrl}/rest/v1/projects?select=id,title,slug,category,year,cover_image,seo_description&order=created_at.desc&limit=3`,
            { headers }
          ),
        ]);

        if (cancelled) return;

        if (postsRes.ok) {
          const postsData = await postsRes.json();
          if (!cancelled && Array.isArray(postsData) && postsData.length > 0) {
            const changed =
              postsData.length !== FALLBACK_LATEST_POSTS.length ||
              postsData.some(
                (p: any, i: number) =>
                  p.slug !== FALLBACK_LATEST_POSTS[i]?.slug || p.title !== FALLBACK_LATEST_POSTS[i]?.title
              );
            if (changed) setLatestPosts(postsData);
          }
        }

        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          if (!cancelled && Array.isArray(projectsData) && projectsData.length > 0) {
            const validDbProjects = projectsData.filter((p: any) => Boolean(p.slug));
            const merged: any[] = [...validDbProjects];
            FALLBACK_FEATURED_PROJECTS.forEach((fallbackProject) => {
              if (merged.length < 3 && !merged.some((item) => item.slug === fallbackProject.slug)) {
                merged.push(fallbackProject);
              }
            });
            const topThree = merged.slice(0, 3);
            const changed =
              topThree.length !== FALLBACK_FEATURED_PROJECTS.length ||
              topThree.some(
                (p: any, i: number) =>
                  p.slug !== FALLBACK_FEATURED_PROJECTS[i]?.slug || p.title !== FALLBACK_FEATURED_PROJECTS[i]?.title
              );
            if (changed && topThree.length > 0) {
              setFeaturedProjects(topThree);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching homepage data:', error);
      }
    };

    const onFirstInteraction = () => {
      void fetchHomepageData();
    };

    interactionEvents.forEach((evt) =>
      window.addEventListener(evt, onFirstInteraction, { once: true, passive: true })
    );

    const scheduleIdleFetch = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(
          () => {
            timeoutHandle = window.setTimeout(() => {
              void fetchHomepageData();
            }, 6000);
          },
          { timeout: 7000 }
        );
      } else {
        timeoutHandle = window.setTimeout(() => {
          void fetchHomepageData();
        }, 6500);
      }
    };

    if (document.readyState === 'complete') {
      scheduleIdleFetch();
    } else {
      window.addEventListener('load', scheduleIdleFetch, { once: true });
    }

    return () => {
      cancelled = true;
      removeInteractionListeners();
      window.removeEventListener('load', scheduleIdleFetch);
      if (idleHandle !== null && 'cancelIdleCallback' in window) {
        (window as any).cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, []);

  return (
    <div>
      <SEO
        title="Nguyễn Trọng Hữu | Giải pháp Web, App & AI Automation"
        description="Tư vấn và phát triển Web, Mobile App, kiến trúc hệ thống và AI Automation giúp doanh nghiệp tối ưu vận hành và tăng trưởng bền vững."
        url="https://nguyentronghuu.com"
        keywords="Nguyễn Trọng Hữu, tư vấn công nghệ, AI Automation, Web Developer, Mobile App, chuyển đổi số"
      />

      <section className="relative overflow-hidden border-b border-zinc-200/60 px-6 pb-20 pt-28 md:px-12 md:pb-28 md:pt-40">
        <div className="pointer-events-none absolute -right-32 top-12 h-80 w-80 rounded-full bg-amber-100/60 dark:bg-amber-500/10 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center md:items-start gap-14 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-8 lg:col-span-8">
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-zinc-200 bg-white/80 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-600 shadow-sm backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              Tư vấn · Thiết kế · Triển khai
            </div>
            <h1 className="mb-6 max-w-4xl font-serif text-4xl leading-[1.18] tracking-tight text-zinc-900 text-balance sm:text-5xl sm:leading-[1.14] md:mb-8 md:text-6xl md:leading-[1.1] lg:text-7xl">
              Biến ý tưởng thành <span className="italic text-zinc-500 dark:text-amber-400/90">Web, App & AI</span> vận hành hiệu quả.
            </h1>
            <p className="mb-9 max-w-2xl text-base leading-relaxed text-zinc-600 md:text-lg">
              Mình là Nguyễn Trọng Hữu — tư vấn và xây dựng sản phẩm số giúp doanh nghiệp giảm thao tác thủ công, kết nối dữ liệu và nâng cao trải nghiệm khách hàng.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/contact"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-zinc-950 dark:bg-amber-500 px-6 py-3 text-sm font-semibold text-white dark:text-zinc-950 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-amber-500 hover:text-zinc-950 dark:hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                <span>Nhận tư vấn</span>
                <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                to="/projects"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white/70 px-6 py-3 text-sm font-semibold text-zinc-900 transition-all hover:-translate-y-0.5 hover:border-zinc-950 dark:hover:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                <span>Xem dự án</span>
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <dl className="mt-10 grid max-w-2xl grid-cols-3 divide-x divide-zinc-200 border-y border-zinc-200 py-5">
              <div className="pr-3 sm:pr-6">
                <dt className="text-xl font-semibold text-zinc-900 sm:text-2xl">5+</dt>
                <dd className="mt-1 text-[11px] leading-snug text-zinc-600 sm:text-xs">Năm kinh nghiệm</dd>
              </div>
              <div className="px-3 sm:px-6">
                <dt className="text-sm font-semibold text-zinc-900 sm:text-base">Web · App</dt>
                <dd className="mt-1 text-[11px] leading-snug text-zinc-600 sm:text-xs">Phát triển sản phẩm</dd>
              </div>
              <div className="pl-3 sm:pl-6">
                <dt className="text-sm font-semibold text-zinc-900 sm:text-base">AI Automation</dt>
                <dd className="mt-1 text-[11px] leading-snug text-zinc-600 sm:text-xs">Tối ưu vận hành</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[300px] md:col-span-4 md:mt-4 md:max-w-[340px]">
            <div className="absolute -inset-3 rounded-tr-[5rem] rounded-bl-[5rem] border border-amber-300/60 dark:border-amber-500/35" aria-hidden="true" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-bl-[4.5rem] rounded-tr-[4.5rem] border border-zinc-200/70 dark:border-zinc-800 bg-zinc-100 shadow-xl shadow-zinc-900/10">
              <img
                src="/avatar.webp"
                srcSet="/avatar-400w.webp 400w, /avatar.webp 680w"
                sizes="(max-width: 767px) 300px, 340px"
                alt="Nguyễn Trọng Hữu - Chuyên gia tư vấn và phát triển giải pháp Web, App, AI"
                width="340"
                height="453"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 shadow-lg">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              Web · App · AI Automation
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 md:py-12 border-y border-zinc-200/50 bg-white overflow-hidden flex whitespace-nowrap" aria-label="Lĩnh vực chuyên môn">
        <div className="animate-marquee inline-flex space-x-8 md:space-x-12 items-center">
          {[...Array(4)].map((_, i) => (
            <React.Fragment key={i}>
              <span className="text-lg md:text-2xl font-serif text-zinc-600 dark:text-zinc-400">System Architecture</span>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">•</span>
              <span className="text-lg md:text-2xl font-serif text-zinc-600 dark:text-zinc-400">Web & App Development</span>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">•</span>
              <span className="text-lg md:text-2xl font-serif text-zinc-600 dark:text-zinc-400">AI Automation</span>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">•</span>
              <span className="text-lg md:text-2xl font-serif text-zinc-600 dark:text-zinc-400">Tech Consulting</span>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">•</span>
              <span className="text-lg md:text-2xl font-serif text-zinc-600 dark:text-zinc-400">Marketing Strategy</span>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">•</span>
            </React.Fragment>
          ))}
        </div>
      </section>

      <section className="cv-section py-24 md:py-32 bg-zinc-50 border-b border-zinc-200 px-6 md:px-12 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1 relative">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-200 shadow-lg">
                <img
                  referrerPolicy="no-referrer"
                  src={homeAiWorkflowPortrait}
                  alt="Nguyễn Trọng Hữu"
                  width="600"
                  height="750"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover md:grayscale md:hover:grayscale-0 transition-all duration-700 hover:scale-105"
                />
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2">
              <h2 className="text-xs font-bold text-zinc-600 uppercase tracking-widest mb-6 lg:mb-8">Nguyễn Trọng Hữu là ai?</h2>

              <p className="text-xl md:text-3xl leading-snug text-zinc-900 font-serif font-medium mb-8">
                Mình là một người tư vấn và xây dựng nền tảng công nghệ, giải pháp số và AI.
              </p>

              <div className="space-y-6 text-sm md:text-base text-zinc-600 mb-10">
                <p>
                  Niềm đam mê của mình là biến những vấn đề phức tạp thành các giải pháp công nghệ đơn giản, tinh tế và mang lại hiệu quả cao nhất cho doanh nghiệp.
                </p>
                <p>
                  Từ việc kiến tạo các hệ thống Web, App toàn diện đến tích hợp AI Automation, mình luôn đặt yếu tố <span className="text-zinc-900 italic font-medium">"Tối ưu hóa"</span> và <span className="text-zinc-900 italic font-medium">"Trải nghiệm người dùng"</span> lên hàng đầu.
                </p>
                <p>
                  Ngoài công việc, mình còn là một người thích chia sẻ kiến thức về Marketing, Quản trị hệ thống và các góc nhìn về Công nghệ qua blog cá nhân này.
                </p>
              </div>

              <div>
                <Link
                  to="/about"
                  className="inline-flex items-center space-x-2 border-b-2 border-zinc-900 dark:border-amber-400 pb-1 text-sm font-medium text-zinc-900 hover:text-amber-700 dark:hover:text-amber-400 hover:border-amber-600 transition-colors"
                >
                  <span>Biết thêm về mình</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="cv-section py-24 md:py-32 border-b border-zinc-200 px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div className="max-w-xl">
              <p className="text-xs font-bold text-zinc-600 uppercase tracking-widest mb-4">Sản phẩm & Giải pháp</p>
              <h2 className="text-2xl md:text-4xl font-serif text-zinc-900 leading-tight">
                Dự án tiêu biểu
              </h2>
            </div>

            <div>
              <Link
                to="/projects"
                className="inline-flex items-center space-x-2 border-b-2 border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-amber-400 pb-1 text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:hover:text-amber-400 transition-colors"
              >
                <span>Xem tất cả dự án</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProjects.map((project) => {
              const primaryCategory = project.category?.split('/')[0]?.trim() || project.category;

              return (
                <div key={project.slug || project.id} className="h-full">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 transition-all duration-500 hover:-translate-y-1 hover:border-amber-400 dark:hover:border-amber-500/60 hover:shadow-xl hover:shadow-zinc-900/5"
                  >
                    <div className="relative aspect-video overflow-hidden border-b border-zinc-200/70 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                      <img
                        src={optimizeImageUrl(project.cover_image || '', 600)}
                        alt={project.title}
                        width="600"
                        height="338"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="mb-3 flex items-center justify-between gap-2 text-xs font-medium text-zinc-500">
                        {primaryCategory && (
                          <span className="truncate text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                            {primaryCategory}
                          </span>
                        )}
                        {project.year && <span className="shrink-0 tabular-nums">{project.year}</span>}
                      </div>

                      <h3 className="font-serif text-xl leading-snug text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400 line-clamp-2">
                        {project.title}
                      </h3>

                      {project.seo_description && (
                        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {project.seo_description}
                        </p>
                      )}

                      <div className="mt-auto pt-5 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 text-sm font-medium text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400">
                        <span>Xem case study</span>
                        <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest Blog Posts Section */}
      <section className="cv-section py-24 md:py-32 bg-white px-6 md:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div className="max-w-xl">
              <p className="text-xs font-bold text-zinc-600 uppercase tracking-widest mb-4">Góc nhìn & Phân tích</p>
              <h2 className="text-2xl md:text-4xl font-serif text-zinc-900 leading-tight">
                Bài viết mới nhất
              </h2>
            </div>

            <div>
              <Link
                to="/blog"
                className="inline-flex items-center space-x-2 border-b-2 border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-amber-400 pb-1 text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:hover:text-amber-400 transition-colors"
              >
                <span>Xem tất cả bài viết</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestPosts.map((post) => (
              <div key={post.id || post.slug} className="h-full">
                <Link
                  to={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60 transition-all duration-500 hover:-translate-y-1 hover:border-amber-400 dark:hover:border-amber-500/60 hover:bg-white hover:shadow-xl hover:shadow-zinc-900/5"
                >
                  <div className="relative aspect-video w-full overflow-hidden border-b border-zinc-200/70 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950">
                    <img
                      src={optimizeImageUrl(post.cover_image || '', 400)}
                      alt={post.title}
                      width="400"
                      height="225"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    {post.category && (
                      <p className="mb-2 truncate text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                        {post.category}
                      </p>
                    )}
                    <div className="mb-3 flex items-center space-x-2.5 text-xs font-medium text-zinc-500 tabular-nums">
                      <span>{new Date(post.created_at).toLocaleDateString('vi-VN')}</span>
                      <span className="h-1 w-1 rounded-full bg-amber-500" aria-hidden="true" />
                      <span>{getReadingMinutes(post)} phút đọc</span>
                    </div>
                    <h3 className="mb-4 font-serif text-xl leading-snug text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400 line-clamp-2">
                      {post.title}
                    </h3>
                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-zinc-200/70 dark:border-zinc-800 text-sm font-medium text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400">
                      <span>Đọc bài phân tích</span>
                      <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
