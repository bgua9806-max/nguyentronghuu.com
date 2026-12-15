import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { FADE_UP, BLOG_POSTS, enrichPostRecord } from '../data';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { supabase } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/imageUtils';

type BlogFilterId = 'all' | 'ai' | 'arch' | 'automation' | 'growth';

const BLOG_FILTERS: { id: BlogFilterId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ai', label: 'AI Agent & MCP' },
  { id: 'arch', label: 'Kiến trúc & SaaS' },
  { id: 'automation', label: 'Automation & Vận hành' },
  { id: 'growth', label: 'SEO, GEO & Growth' },
];

function matchesBlogFilter(post: any, filter: BlogFilterId): boolean {
  if (filter === 'all') return true;
  const haystack = `${post.category || ''} ${post.title || ''} ${post.excerpt || ''}`.toLowerCase();
  switch (filter) {
    case 'ai':
      return /ai|agent|mcp|llm|prompt|gemini|claude|gpt|mausbot/.test(haystack);
    case 'arch':
      return /web|app|saas|kiến trúc|architecture|crm|3d|system|hệ thống|database|supabase/.test(haystack);
    case 'automation':
      return /automation|tự động|n8n|workflow|zalo|vận hành/.test(haystack);
    case 'growth':
      return /seo|geo|marketing|ads|meta|tiktok|google|tăng trưởng|content|thương hiệu|chuyển đổi/.test(haystack);
    default:
      return true;
  }
}

function estimateReadingMinutes(html = ''): number {
  const words = String(html).replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.ceil(words / 220));
}

export default function BlogList() {
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<BlogFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false });

        if (error) throw error;
        const dbPosts = (data || []).map((item) => enrichPostRecord(item));
        const combined = [...dbPosts];
        BLOG_POSTS.forEach((p) => {
          if (!combined.some((item) => item.slug === p.slug || item.title === p.title)) {
            combined.unshift(
              enrichPostRecord({
                ...p,
                cover_image: p.img,
                status: 'published',
                created_at: new Date().toISOString(),
              })
            );
          }
        });
        setPosts(combined);
      } catch (error) {
        console.error('Error fetching posts:', error);
        setPosts(
          BLOG_POSTS.map((p) =>
            enrichPostRecord({
              ...p,
              cover_image: p.img,
              status: 'published',
              created_at: new Date().toISOString(),
            })
          )
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (!matchesBlogFilter(post, activeFilter)) return false;
      if (!query) return true;
      const haystack = `${post.title || ''} ${post.category || ''} ${post.excerpt || ''} ${post.seo_description || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [posts, activeFilter, searchQuery]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pt-32 pb-24 md:pt-40 md:pb-32 bg-white px-6 md:px-12 min-h-screen"
    >
      <SEO
        title="Blog Công nghệ, Kiến trúc Hệ thống & AI Automation"
        description="Góc nhìn thực chiến từ Nguyễn Trọng Hữu về phát triển Web/App, kiến trúc Multi-Agent AI, giao thức MCP, Technical SEO, GEO và tăng trưởng số cho doanh nghiệp."
        type="collection"
        url="https://nguyentronghuu.com/blog"
        keywords="blog công nghệ, AI Automation, Multi-Agent MCP, kiến trúc phần mềm, Technical SEO, GEO, Digital Marketing"
        breadcrumbs={[
          { name: 'Trang chủ', url: 'https://nguyentronghuu.com' },
          { name: 'Bài viết', url: 'https://nguyentronghuu.com/blog' },
        ]}
      />

      <div className="max-w-6xl mx-auto">
        <motion.div
          initial="initial"
          whileInView="whileInView"
          variants={FADE_UP}
          className="mb-12 md:mb-16 max-w-3xl"
        >
          <p className="text-xs md:text-sm font-bold text-zinc-500 uppercase tracking-widest mb-6 md:mb-8">
            Góc nhìn &amp; Phân tích
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif text-zinc-900 leading-[1.16] md:leading-[1.12] tracking-tight text-balance mb-6">
            Đúc kết thực chiến từ <span className="italic text-zinc-500 font-light">sản phẩm &amp; vận hành.</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl">
            Các bài phân tích chuyên sâu về kiến trúc Web/App, hệ thống Multi-Agent AI, tối ưu tìm kiếm thế hệ mới (SEO &amp; GEO) và chiến lược tăng trưởng đo lường được.
          </p>
        </motion.div>

        <search
          aria-label="Tìm kiếm và lọc bài viết"
          className="mb-10 flex flex-col gap-4 md:mb-14 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2">
            {BLOG_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-300 ${
                    isActive
                      ? 'border-zinc-950 bg-zinc-950 text-white dark:border-amber-500 dark:bg-amber-500 dark:text-zinc-950'
                      : 'border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-300 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="w-full lg:w-72">
            <label htmlFor="blog-search-input" className="sr-only">
              Tìm bài viết theo từ khóa
            </label>
            <input
              id="blog-search-input"
              type="search"
              inputMode="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo chủ đề, công nghệ..."
              className="w-full rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none transition-colors"
            />
          </div>
        </search>

        <div className="border-t border-zinc-200">
          {isLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="animate-spin text-amber-500" size={40} />
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-24 text-center text-zinc-500">
              Không tìm thấy bài viết phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            filteredPosts.map((post, idx) => {
              const readingMinutes = estimateReadingMinutes(post.content);
              const summary = post.excerpt || post.seo_description;
              return (
                <motion.div
                  key={post.id || post.slug}
                  initial="initial"
                  whileInView="whileInView"
                  viewport={{ once: true, margin: '-50px' }}
                  variants={{
                    initial: { opacity: 0, y: 20 },
                    whileInView: { opacity: 1, y: 0, transition: { duration: 0.5, delay: Math.min(idx * 0.05, 0.25) } },
                  }}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group w-full text-left flex flex-col md:flex-row md:items-center justify-between py-9 md:py-11 border-b border-zinc-200 transition-colors"
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10 lg:gap-14 w-full">
                      <div className="md:hidden w-full aspect-video bg-zinc-100 overflow-hidden rounded-2xl">
                        <img
                          src={optimizeImageUrl(post.cover_image || '/images/agenthub-cover.webp', 800)}
                          alt={post.title}
                          width="800"
                          height="450"
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>

                      <div className="hidden md:flex flex-col w-28 shrink-0 text-xs font-medium text-zinc-500 tabular-nums">
                        <span>{new Date(post.created_at).toLocaleDateString('vi-VN')}</span>
                        <span className="mt-1 text-zinc-400">{readingMinutes} phút đọc</span>
                      </div>

                      <div className="hidden md:block w-36 aspect-video bg-zinc-100 shrink-0 overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800">
                        <img
                          src={optimizeImageUrl(post.cover_image || '/images/agenthub-cover.webp', 320)}
                          alt={post.title}
                          width="144"
                          height="81"
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                            {post.category}
                          </span>
                          <span className="md:hidden w-1 h-1 rounded-full bg-zinc-300" />
                          <span className="md:hidden text-xs font-medium text-zinc-500 tabular-nums">
                            {new Date(post.created_at).toLocaleDateString('vi-VN')} · {readingMinutes} phút đọc
                          </span>
                        </div>

                        <h2 className="text-xl md:text-2xl lg:text-3xl font-serif text-zinc-950 dark:text-zinc-100 mb-2.5 leading-snug group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                          {post.title}
                        </h2>

                        {summary && (
                          <p className="line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
                            {summary}
                          </p>
                        )}
                      </div>

                      <div className="hidden md:flex shrink-0 w-12 h-12 items-center justify-center relative overflow-hidden rounded-full border border-zinc-300 dark:border-zinc-700 group-hover:border-zinc-950 dark:group-hover:border-amber-500 transition-colors duration-300">
                        <span className="absolute inset-0 bg-zinc-950 dark:bg-amber-500 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
                        <ArrowRight
                          size={20}
                          className="relative z-10 text-zinc-800 dark:text-zinc-200 group-hover:text-white dark:group-hover:text-zinc-950 transform -rotate-45 group-hover:rotate-0 transition-all duration-500 ease-out"
                        />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}
