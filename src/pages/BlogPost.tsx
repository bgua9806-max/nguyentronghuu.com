import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Share2, Loader2 } from 'lucide-react';
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { supabase } from '../lib/supabase';
import { BLOG_POSTS, enrichPostRecord } from '../data';
import { cleanEditorialHtml, decodeHtmlEntities, extractFaqsFromHtml } from '../lib/contentUtils';
import { optimizeImageUrl } from '../lib/imageUtils';

const TOPIC_TOKENS = [
  'mcp',
  'rag',
  'fts5',
  'vector',
  'rbac',
  'finops',
  'token',
  'cache',
  'hitl',
  'governance',
  'evals',
  'multi-agent',
  'agent',
  'idp',
  'ocr',
  'erp',
  'crm',
  'zalo',
  'geo',
  'seo',
  'roi',
  'tco',
  'ads',
  'marketing',
  'sheets',
];

function rankRelatedPosts(current: any, candidates: any[], limit = 3): any[] {
  const currentCat = String(current?.category || '').toLowerCase();
  const currentText = `${current?.title || ''} ${current?.category || ''} ${current?.excerpt || ''}`.toLowerCase();
  const activeTokens = TOPIC_TOKENS.filter((t) => currentText.includes(t));

  return [...candidates]
    .filter((item) => item && item.slug !== current?.slug && item.id !== current?.id)
    .map((item) => {
      const cat = String(item.category || '').toLowerCase();
      const text = `${item.title || ''} ${item.category || ''} ${item.excerpt || ''} ${item.seo_description || ''}`.toLowerCase();
      let score = 0;
      if (currentCat && cat === currentCat) score += 5;
      else if (currentCat && cat.includes('ai') && currentCat.includes('ai')) score += 2;
      for (const token of activeTokens) {
        if (text.includes(token)) score += 1.5;
      }
      return { item, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.item.created_at || 0).getTime() - new Date(a.item.created_at || 0).getTime();
    })
    .slice(0, limit)
    .map((entry) => entry.item);
}

const headingSlug = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const preparePostContent = (value = '') => {
  const toc: { id: string; label: string; level: number }[] = [];
  const usedIds = new Map<string, number>();
  const html = cleanEditorialHtml(value).replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level, attributes, innerHtml) => {
      const label = decodeHtmlEntities(String(innerHtml).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      if (!label) return _match;
      const baseId = headingSlug(label) || `noi-dung-${toc.length + 1}`;
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
      const cleanAttributes = String(attributes).replace(/\s+id=(['"])[\s\S]*?\1/gi, '');
      toc.push({ id, label, level: Number(level) });
      return `<h${level}${cleanAttributes} id="${id}">${innerHtml}</h${level}>`;
    }
  );

  return { html, toc };
};

const formatDate = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '';

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<any[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [shareText, setShareText] = useState('Chia sẻ');
  const [relatedPosts, setRelatedPosts] = useState<any[]>([]);
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .eq('slug', slug)
          .single();

        if (!error && data) {
          const enriched = enrichPostRecord(data);
          setPost(enriched);
          setLikes(data.likes || 0);

          const sessionKey = `viewed_${slug}`;
          if (!sessionStorage.getItem(sessionKey)) {
            sessionStorage.setItem(sessionKey, 'true');
            try {
              const { error: rpcError } = await supabase.rpc('increment_post_views', { post_slug: slug });
              if (rpcError) {
                await supabase
                  .from('posts')
                  .update({ views: (data.views || 0) + 1 })
                  .eq('id', data.id);
              }
            } catch (vErr) {
              console.warn('Could not increment views:', vErr);
            }
          }

          const { data: commentsData } = await supabase
            .from('comments')
            .select('*')
            .eq('post_id', data.id)
            .order('created_at', { ascending: false });

          setComments(commentsData || []);

          const { data: relatedData } = await supabase
            .from('posts')
            .select('id,slug,title,category,cover_image,excerpt,seo_description,created_at')
            .eq('status', 'published')
            .neq('id', data.id)
            .limit(18)
            .order('created_at', { ascending: false });

          const enrichedCandidates = (relatedData || []).map((item) => enrichPostRecord(item));
          setRelatedPosts(rankRelatedPosts(enriched, enrichedCandidates, 3));
        } else {
          const staticPost = BLOG_POSTS.find((p) => p.slug === slug || String(p.id) === slug);
          if (staticPost) {
            const enrichedStatic = enrichPostRecord({
              ...staticPost,
              cover_image: (staticPost as any).cover_image || staticPost.img,
              created_at: (staticPost as any).created_at || new Date().toISOString(),
              status: 'published',
              views: 142,
              likes: 24,
              seo_title: (staticPost as any).seo_title || `${staticPost.title} | Nguyễn Trọng Hữu`,
              seo_description: (staticPost as any).seo_description || staticPost.excerpt || staticPost.title,
            });
            setPost(enrichedStatic);
            setLikes(24);
            const fallbackCandidates = BLOG_POSTS.filter((p) => p.slug !== slug).map((p) =>
              enrichPostRecord({
                ...p,
                cover_image: (p as any).cover_image || p.img,
                created_at: (p as any).created_at || new Date().toISOString(),
              })
            );
            setRelatedPosts(rankRelatedPosts(enrichedStatic, fallbackCandidates, 3));
          } else {
            throw error || new Error('Post not found');
          }
        }
      } catch (error) {
        console.error('Error fetching post:', error);
        const staticPost = BLOG_POSTS.find((p) => p.slug === slug || String(p.id) === slug);
        if (staticPost) {
          const enrichedStatic = enrichPostRecord({
            ...staticPost,
            cover_image: (staticPost as any).cover_image || staticPost.img,
            created_at: (staticPost as any).created_at || new Date().toISOString(),
            status: 'published',
            views: 142,
            likes: 24,
            seo_title: (staticPost as any).seo_title || `${staticPost.title} | Nguyễn Trọng Hữu`,
            seo_description: (staticPost as any).seo_description || staticPost.excerpt || staticPost.title,
          });
          setPost(enrichedStatic);
          setLikes(24);
          const fallbackCandidates = BLOG_POSTS.filter((p) => p.slug !== slug).map((p) =>
            enrichPostRecord({
              ...p,
              cover_image: (p as any).cover_image || p.img,
              created_at: (p as any).created_at || new Date().toISOString(),
            })
          );
          setRelatedPosts(rankRelatedPosts(enrichedStatic, fallbackCandidates, 3));
        } else {
          navigate('/blog');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) fetchPost();
  }, [slug, navigate]);

  const preparedContent = useMemo(
    () => preparePostContent(post?.content || ''),
    [post?.content]
  );

  useEffect(() => {
    if (isLoading || !post || !window.location.hash) return;
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const el = document.getElementById(targetId);
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isLoading, post?.slug]);

  useEffect(() => {
    if (!post) return;

    const updateProgress = () => {
      const content = document.getElementById('article-content');
      if (!content) return;
      const start = content.offsetTop - window.innerHeight * 0.2;
      const end = content.offsetTop + content.offsetHeight - window.innerHeight * 0.7;
      const distance = Math.max(end - start, 1);
      const progress = Math.min(100, Math.max(0, ((window.scrollY - start) / distance) * 100));
      setReadingProgress(progress);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [post]);

  useEffect(() => {
    if (!preparedContent.toc.length) return;
    setActiveHeadingId(preparedContent.toc[0].id);

    let rafPending = false;
    const updateActiveHeading = () => {
      rafPending = false;
      const threshold = 180;
      let currentId = preparedContent.toc[0].id;
      for (const item of preparedContent.toc) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = item.id;
        }
      }
      setActiveHeadingId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(updateActiveHeading);
    };

    updateActiveHeading();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [preparedContent.toc]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 size={40} className="text-amber-500 animate-spin mb-4" />
        <p className="text-zinc-500 font-medium">Đang tải bài viết...</p>
      </div>
    );
  }

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const handleLike = async () => {
    if (!post) return;

    try {
      const newLikes = isLiked ? likes - 1 : likes + 1;
      setLikes(newLikes);
      setIsLiked(!isLiked);

      await supabase
        .from('posts')
        .update({ likes: newLikes })
        .eq('id', post.id);
    } catch (error) {
      console.error('Error updating like:', error);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareText('Đã chép link!');
    setTimeout(() => setShareText('Chia sẻ'), 2000);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !post) return;

    const displayName = authorName.trim() || 'Độc giả';
    const newComment = {
      post_id: post.id,
      parent_id: replyingTo,
      name: displayName,
      content: commentText.trim(),
      created_at: new Date().toISOString(),
      is_admin: false,
    };

    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([newComment])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setComments([data, ...comments]);
      }
      setCommentText('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const extractedFaqs = extractFaqsFromHtml(preparedContent.html);
  const wordCount = preparedContent.html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const summaryText = post.excerpt || post.seo_description;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden="true">
        <div className="h-full bg-amber-500 transition-[width] duration-150" style={{ width: `${readingProgress}%` }} />
      </div>

      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="mx-auto min-h-screen max-w-6xl px-5 sm:px-6 pb-20 pt-28 md:px-12 md:pb-32 md:pt-40 w-full"
      >
        <SEO
          title={post.seo_title || post.title}
          description={post.seo_description || `Đọc bài viết về ${post.title} trên blog của Nguyễn Trọng Hữu`}
          type="article"
          image={post.cover_image}
          url={`https://nguyentronghuu.com/blog/${post.slug}`}
          keywords={`${post.category}, ${post.title}`}
          publishedTime={post.created_at}
          modifiedTime={post.updated_at || post.created_at}
          articleSection={post.category}
          wordCount={wordCount}
          faqs={extractedFaqs.length > 0 ? extractedFaqs : undefined}
          breadcrumbs={[
            { name: 'Trang chủ', url: 'https://nguyentronghuu.com' },
            { name: 'Bài viết', url: 'https://nguyentronghuu.com/blog' },
            { name: post.title, url: `https://nguyentronghuu.com/blog/${post.slug}` },
          ]}
        />

        <Link
          to="/blog"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-950 dark:hover:text-white transition-colors mb-8 md:mb-12"
        >
          <ArrowLeft size={16} />
          <span>Trở lại Thư viện bài viết</span>
        </Link>

        {/* Unified Single-Axis 2-Column Editorial Layout on Desktop */}
        <div
          className={`grid grid-cols-1 gap-12 items-start ${
            preparedContent.toc.length > 0 ? 'lg:grid-cols-[minmax(0,740px)_256px] lg:justify-between' : 'max-w-[740px]'
          }`}
        >
          {/* Left Primary Reading Column */}
          <div className="min-w-0 w-full">
            <header className="mb-10">
              <div className="flex flex-wrap items-center gap-2.5 mb-5 text-xs sm:text-sm font-medium text-zinc-500">
                <span className="rounded-full bg-amber-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                  {post.category}
                </span>
                <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="tabular-nums">{formatDate(post.created_at)}</span>
                <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                <span className="tabular-nums">{readingMinutes} phút đọc</span>
              </div>

              <h1 className="text-[clamp(1.75rem,1.25rem+2.2vw,3.15rem)] font-serif text-zinc-900 leading-[1.2] tracking-tight text-balance mb-7">
                {post.title}
              </h1>

              <div className="mb-8 flex items-center justify-between gap-4 border-y border-zinc-200/80 dark:border-zinc-800 py-4">
                <Link to="/about" className="group flex items-center gap-3 min-h-11">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-950 dark:bg-amber-500 font-serif text-base font-bold text-white dark:text-zinc-950">
                    H
                  </span>
                  <span>
                    <span className="block text-[11px] text-zinc-500">Tác giả &amp; Kiến trúc</span>
                    <span className="block text-sm font-semibold text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400">
                      Nguyễn Trọng Hữu
                    </span>
                  </span>
                </Link>
                {post.updated_at && (
                  <span className="text-right text-xs leading-relaxed text-zinc-500">
                    Cập nhật
                    <br />
                    <strong className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                      {formatDate(post.updated_at)}
                    </strong>
                  </span>
                )}
              </div>

              {summaryText && (
                <div id="tom-tat-nhanh" className="editorial-callout mb-8">
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                    Điểm cốt lõi
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {summaryText}
                  </p>
                </div>
              )}

              <div className="w-full aspect-video bg-zinc-100 dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 shadow-lg shadow-zinc-950/5">
                <img
                  src={optimizeImageUrl(post.cover_image || '/images/agenthub-cover.webp', 1200)}
                  alt={post.title}
                  width="1200"
                  height="675"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </header>

            {/* Mobile & Tablet Collapsible Table of Contents */}
            {preparedContent.toc.length > 0 && (
              <details className="mb-9 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-4 lg:hidden">
                <summary className="cursor-pointer text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Mục lục bài viết ({preparedContent.toc.length} mục)
                </summary>
                <nav
                  className="mt-3 space-y-1 border-t border-zinc-200/80 dark:border-zinc-800 pt-3"
                  aria-label="Mục lục bài viết trên điện thoại"
                >
                  {preparedContent.toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`block py-1.5 text-sm text-zinc-600 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-400 ${
                        item.level === 3 ? 'pl-4 text-xs' : 'font-medium'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </details>
            )}

            {/* Main Editorial Body (Clean Inter sans-serif body + Playfair Display headings) */}
            <div
              id="article-content"
              className="w-full min-w-0 prose md:prose-lg prose-zinc dark:prose-invert max-w-none scroll-mt-28 text-base md:text-[1.0625rem] leading-[1.78] text-zinc-700 dark:text-zinc-300 prose-headings:scroll-mt-28 prose-img:rounded-xl prose-a:text-amber-700 dark:prose-a:text-amber-400"
            >
              {post.content ? (
                <div dangerouslySetInnerHTML={{ __html: preparedContent.html }} />
              ) : (
                <p className="mb-8 italic text-zinc-500">Nội dung đang được cập nhật...</p>
              )}
            </div>

            {/* Interactions & Discussion Section (Aligned along the exact same reading axis) */}
            <section className="mt-14 border-t border-zinc-200/80 dark:border-zinc-800 pt-10">
              <aside
                className="mb-9 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-5 text-sm leading-relaxed text-zinc-600"
                aria-label="Thông tin biên tập"
              >
                <p>
                  <strong className="text-zinc-900">Về nội dung này:</strong> Bài viết do Nguyễn Trọng Hữu trực tiếp kiến trúc, kiểm chứng kỹ thuật và chịu trách nhiệm biên tập. Ngày xuất bản và cập nhật được hiển thị ở đầu bài.{' '}
                  <Link
                    to="/editorial-policy"
                    className="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-4"
                  >
                    Xem nguyên tắc biên tập
                  </Link>
                  .
                </p>
                <div className="mt-4 pt-4 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-zinc-500">
                    Cần tư vấn áp dụng kiến trúc này vào quy trình thực tế của doanh nghiệp?
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <Link
                      to="/projects"
                      className="inline-flex min-h-10 items-center text-zinc-800 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 underline underline-offset-4"
                    >
                      Xem Case Study
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-zinc-950 dark:bg-amber-500 px-4 py-2 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-amber-400 transition-colors"
                    >
                      <span>Đặt lịch trao đổi</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              </aside>

              <div className="flex flex-wrap items-center justify-between gap-3 mb-12">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleLike}
                    aria-pressed={isLiked}
                    className={`inline-flex min-h-11 items-center gap-2.5 px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
                      isLiked
                        ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-amber-500 dark:text-zinc-950 dark:border-amber-500'
                        : 'bg-transparent text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${isLiked ? 'bg-amber-400 dark:bg-zinc-950' : 'bg-amber-500'}`}
                      aria-hidden="true"
                    />
                    <span>Hữu ích</span>
                    <span className="opacity-50">·</span>
                    <span className="tabular-nums">{likes}</span>
                  </button>

                  <a
                    href="#binh-luan"
                    className="inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-transparent text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    <span>Thảo luận</span>
                    <span className="opacity-50">·</span>
                    <span className="tabular-nums">{comments.length}</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-transparent text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  <Share2 size={16} />
                  <span>{shareText}</span>
                </button>
              </div>

              {/* Comments Area */}
              <div id="binh-luan" className="scroll-mt-28">
                <h2 className="text-2xl font-serif text-zinc-900 mb-7">Thảo luận ({comments.length})</h2>

                <form onSubmit={handleCommentSubmit} className="mb-12 relative group">
                  {replyingTo && (
                    <div className="flex items-center justify-between mb-4 bg-zinc-50 border border-zinc-200/80 dark:border-zinc-800 px-4 py-3 rounded-xl text-sm">
                      <span className="text-zinc-600">
                        Đang trả lời:{' '}
                        <span className="font-medium text-zinc-900">
                          {comments.find((c) => c.id === replyingTo)?.name || 'Độc giả'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="min-h-9 px-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white text-xs uppercase tracking-widest font-bold"
                      >
                        Hủy
                      </button>
                    </div>
                  )}

                  <div className="relative border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 focus-within:bg-white dark:focus-within:bg-zinc-900 focus-within:border-amber-400 dark:focus-within:border-amber-500/60 focus-within:shadow-md transition-all duration-300 rounded-2xl p-3 md:p-4">
                    <label htmlFor="comment-content" className="sr-only">
                      Nội dung bình luận
                    </label>
                    <textarea
                      id="comment-content"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Chia sẻ góc nhìn hoặc câu hỏi thực tế của bạn..."
                      rows={3}
                      className="w-full bg-transparent border-none px-2 py-1.5 min-h-[64px] focus:outline-none focus:ring-0 resize-y text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-base transition-colors"
                    />
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-2 border-t border-zinc-200/70 dark:border-zinc-800 pt-3 px-1">
                      <div className="flex-1 sm:max-w-xs">
                        <label htmlFor="comment-author-name" className="sr-only">
                          Tên hiển thị
                        </label>
                        <input
                          id="comment-author-name"
                          type="text"
                          name="authorName"
                          autoComplete="name"
                          inputMode="text"
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder="Tên hiển thị (tuỳ chọn)"
                          className="min-h-11 w-full rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-amber-500 focus:outline-none transition-colors"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={!commentText.trim()}
                        className="min-h-11 self-end sm:self-auto bg-zinc-950 dark:bg-amber-500 text-white dark:text-zinc-950 font-semibold px-5 py-2.5 rounded-full hover:bg-zinc-800 dark:hover:bg-amber-400 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 dark:disabled:text-zinc-600 disabled:cursor-not-allowed transition-all inline-flex items-center gap-1.5 text-sm"
                      >
                        <span>Gửi bình luận</span>
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-8">
                  {comments
                    .filter((c) => c && !c.parent_id)
                    .map((comment) => (
                      <div key={comment.id} className="flex flex-col space-y-4">
                        <div className="flex space-x-3.5 sm:space-x-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-serif font-semibold flex-shrink-0 ${
                              comment.is_admin
                                ? 'bg-zinc-950 dark:bg-amber-500/20 dark:border dark:border-amber-500/40 text-amber-400'
                                : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            {comment.is_admin ? 'H' : (comment.name || 'Đ').charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="font-medium text-zinc-900">{comment.name || 'Độc giả'}</h3>
                              {comment.is_admin && (
                                <span className="text-[10px] bg-amber-500 text-zinc-950 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                  Tác giả
                                </span>
                              )}
                              <span className="text-zinc-300">·</span>
                              <span className="text-xs text-zinc-500 tabular-nums">
                                {comment.created_at ? new Date(comment.created_at).toLocaleString('vi-VN') : 'Vừa xong'}
                              </span>
                            </div>
                            <p className="text-zinc-700 leading-relaxed mb-2">{comment.content}</p>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingTo(comment.id);
                                setCommentText('');
                              }}
                              className="min-h-9 text-xs font-semibold text-zinc-500 hover:text-amber-600 transition-colors uppercase tracking-widest"
                            >
                              Trả lời
                            </button>
                          </div>
                        </div>

                        {comments.filter((reply) => reply && reply.parent_id === comment.id).length > 0 && (
                          <div className="ml-8 sm:ml-14 space-y-6 mt-2 border-l border-zinc-200/80 dark:border-zinc-800 pl-4 sm:pl-6">
                            {comments
                              .filter((reply) => reply && reply.parent_id === comment.id)
                              .map((reply) => (
                                <div key={reply.id} className="flex space-x-3.5">
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-serif font-semibold flex-shrink-0 ${
                                      reply.is_admin
                                        ? 'bg-zinc-950 dark:bg-amber-500/20 dark:border dark:border-amber-500/40 text-amber-400'
                                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                                    }`}
                                  >
                                    {reply.is_admin ? 'H' : (reply.name || 'Đ').charAt(0).toUpperCase()}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                      <h4 className="font-medium text-zinc-900">{reply.name || 'Độc giả'}</h4>
                                      {reply.is_admin && (
                                        <span className="text-[10px] bg-amber-500 text-zinc-950 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                          Tác giả
                                        </span>
                                      )}
                                      <span className="text-zinc-300">·</span>
                                      <span className="text-xs text-zinc-500 tabular-nums">
                                        {reply.created_at
                                          ? new Date(reply.created_at).toLocaleString('vi-VN')
                                          : 'Vừa xong'}
                                      </span>
                                    </div>
                                    <p className="text-zinc-700 leading-relaxed">{reply.content}</p>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right Sticky Companion Rail on Desktop */}
          {preparedContent.toc.length > 0 && (
            <aside className="hidden lg:block sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto no-scrollbar space-y-4">
              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">Mục lục bài viết</p>
                  <span className="text-[11px] font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                    {Math.round(readingProgress)}%
                  </span>
                </div>

                <div className="h-1 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 mb-3 overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full bg-amber-500 transition-[width] duration-150"
                    style={{ width: `${readingProgress}%` }}
                  />
                </div>

                <nav
                  className="max-h-[calc(100dvh-26rem)] overflow-y-auto no-scrollbar pr-1 space-y-0.5 border-l border-zinc-200 dark:border-zinc-800"
                  aria-label="Mục lục bài viết"
                >
                  {preparedContent.toc.map((item) => {
                    const isActive = activeHeadingId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block border-l-2 -ml-px py-1.5 pr-2 text-xs leading-snug transition-colors ${
                          item.level === 3 ? 'pl-5' : 'pl-3.5 font-semibold'
                        } ${
                          isActive
                            ? 'border-amber-500 text-amber-700 dark:text-amber-400'
                            : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400 mb-1.5">
                  Tư vấn kiến trúc
                </p>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 mb-3">
                  Cần thiết kế hệ thống AI Agent, RAG hoặc MCP may đo riêng cho quy trình doanh nghiệp của bạn?
                </p>
                <Link
                  to="/contact"
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-zinc-950 dark:bg-amber-500 px-4 py-2 text-xs font-semibold text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-amber-400 transition-colors"
                >
                  <span>Trao đổi bài toán</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </aside>
          )}
        </div>

        {/* Related Posts Section (Zero negative-margin mobile overflow) */}
        {relatedPosts.length > 0 && (
          <section className="border-t border-zinc-200/80 dark:border-zinc-800 pt-14 mt-16 md:pt-20 md:mt-24">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl md:text-3xl font-serif text-zinc-900">Bài viết cùng chuyên đề</h2>
              <Link
                to="/blog"
                className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-400 underline underline-offset-4"
              >
                Xem tất cả
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.id || rp.slug}
                  to={`/blog/${rp.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 dark:hover:border-amber-500/60"
                >
                  <div className="w-full aspect-video overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                    <img
                      src={optimizeImageUrl(rp.cover_image || '/images/agenthub-cover.webp', 640)}
                      alt={rp.title}
                      width="640"
                      height="360"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                      {rp.category}
                    </span>
                    <h3 className="text-lg font-serif text-zinc-950 dark:text-zinc-100 mt-1.5 mb-2 leading-snug group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {rp.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {rp.excerpt || rp.seo_description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </motion.article>
    </>
  );
}
