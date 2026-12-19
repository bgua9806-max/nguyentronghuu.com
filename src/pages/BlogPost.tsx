import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Share2, Loader2 } from 'lucide-react';
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { supabase } from '../lib/supabase';
import { BLOG_POSTS, enrichPostRecord } from '../data';
import { cleanEditorialHtml, extractFaqsFromHtml } from '../lib/contentUtils';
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
      else if (currentCat && (cat.includes('ai') && currentCat.includes('ai'))) score += 2;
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
      const label = String(innerHtml).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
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

  const preparedContent = preparePostContent(post.content || '');
  const extractedFaqs = extractFaqsFromHtml(preparedContent.html);
  const wordCount = preparedContent.html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const summaryText = post.excerpt || post.seo_description;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden="true">
        <div className="h-full bg-amber-500" style={{ width: `${readingProgress}%` }} />
      </div>
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="mx-auto min-h-screen max-w-5xl px-4 sm:px-6 pb-24 pt-32 md:px-12 md:pb-32 md:pt-40 w-full overflow-hidden"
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
          className="inline-flex items-center space-x-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors mb-12 md:mb-16"
        >
          <ArrowLeft size={16} />
          <span>Trở lại Bài viết</span>
        </Link>

        <header className="mx-auto mb-12 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-6 text-xs sm:text-sm font-medium text-zinc-500">
            <span className="font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              {post.category}
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <span className="tabular-nums">{formatDate(post.created_at)}</span>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <span className="tabular-nums">{readingMinutes} phút đọc</span>
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif text-zinc-900 leading-tight text-balance mb-8 md:mb-10">
            {post.title}
          </h1>
          <div className="mb-8 flex items-center justify-between gap-5 border-y border-zinc-200 py-5">
            <Link to="/about" className="group flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-950 font-serif text-lg font-semibold text-white">
                H
              </span>
              <span>
                <span className="block text-xs text-zinc-500">Tác giả</span>
                <span className="block text-sm font-semibold text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400">
                  Nguyễn Trọng Hữu
                </span>
              </span>
            </Link>
            {post.updated_at && (
              <span className="text-right text-xs leading-relaxed text-zinc-500">
                Cập nhật
                <br />
                <strong className="font-semibold tabular-nums text-zinc-700">{formatDate(post.updated_at)}</strong>
              </span>
            )}
          </div>

          {summaryText && (
            <div id="tom-tat-nhanh" className="editorial-callout mb-10">
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                Điểm cốt lõi
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">{summaryText}</p>
            </div>
          )}

          <div className="w-full flex justify-center bg-zinc-50 rounded-2xl overflow-hidden mb-12 border border-zinc-200/80 dark:border-zinc-800">
            <img
              src={optimizeImageUrl(post.cover_image || '/images/agenthub-cover.webp', 1200)}
              alt={post.title}
              width="1200"
              height="675"
              className="w-full h-auto max-h-[70vh] object-contain rounded-2xl"
            />
          </div>
        </header>

        {preparedContent.toc.length > 0 && (
          <details className="mx-auto mb-10 max-w-3xl rounded-xl border border-zinc-200 bg-zinc-50 p-5 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-zinc-900">Mục lục bài viết</summary>
            <nav className="mt-4 space-y-1 border-t border-zinc-200 pt-4" aria-label="Mục lục bài viết trên mobile">
              {preparedContent.toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`block py-1.5 text-sm text-zinc-600 hover:text-amber-700 ${item.level === 3 ? 'pl-4' : ''}`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </details>
        )}

        <div
          className={`mb-16 grid w-full min-w-0 max-w-full gap-12 ${
            preparedContent.toc.length > 0 ? 'lg:grid-cols-[220px_minmax(0,1fr)]' : ''
          }`}
        >
          {preparedContent.toc.length > 0 && (
            <aside className="hidden lg:block">
              <nav
                className="sticky top-32 max-h-[calc(100vh-10rem)] overflow-y-auto border-l border-zinc-200 pl-5"
                aria-label="Mục lục bài viết"
              >
                <p className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-500">Mục lục</p>
                <div className="space-y-1">
                  {preparedContent.toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`block py-1.5 text-xs leading-relaxed text-zinc-500 transition-colors hover:text-amber-700 ${
                        item.level === 3 ? 'pl-3' : 'font-semibold text-zinc-700'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </nav>
            </aside>
          )}
          <div
            id="article-content"
            className="w-full min-w-0 max-w-full overflow-hidden prose prose-zinc max-w-none scroll-mt-32 font-serif text-base leading-relaxed text-zinc-700 prose-headings:scroll-mt-32 prose-img:rounded-xl prose-img:shadow-md prose-a:text-amber-600 md:prose-lg md:text-xl"
          >
            {post.content ? (
              <div dangerouslySetInnerHTML={{ __html: preparedContent.html }} />
            ) : (
              <p className="mb-8 italic text-zinc-500">Nội dung đang được cập nhật...</p>
            )}
          </div>
        </div>

        {/* Interactions Section */}
        <section className="ml-auto max-w-3xl border-t border-zinc-200 pt-10">
          <aside
            className="mb-10 rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm leading-relaxed text-zinc-600"
            aria-label="Thông tin biên tập"
          >
            <p>
              <strong className="text-zinc-900">Về nội dung này:</strong> Bài viết do Nguyễn Trọng Hữu trực tiếp kiến trúc, kiểm chứng kỹ thuật và chịu trách nhiệm biên tập. Ngày xuất bản và cập nhật được hiển thị ở đầu bài.{' '}
              <Link to="/editorial-policy" className="font-semibold text-amber-700 underline underline-offset-4">
                Xem nguyên tắc biên tập
              </Link>
              .
            </p>
            <div className="mt-4 pt-4 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-zinc-500">
                Cần tư vấn áp dụng kiến trúc này vào quy trình thực tế của doanh nghiệp?
              </span>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                <Link to="/projects" className="text-zinc-800 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 underline underline-offset-4">
                  Xem Case Study
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-950 dark:bg-amber-500 px-3.5 py-1.5 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-amber-400 transition-colors"
                >
                  <span>Đặt lịch trao đổi</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </aside>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-12">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleLike}
                aria-pressed={isLiked}
                className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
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
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-transparent text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                <span>Thảo luận</span>
                <span className="opacity-50">·</span>
                <span className="tabular-nums">{comments.length}</span>
              </a>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-transparent text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white transition-colors"
            >
              <Share2 size={16} />
              <span>{shareText}</span>
            </button>
          </div>

          {/* Comments Area */}
          <div id="binh-luan" className="mb-10 scroll-mt-28">
            <h2 className="text-2xl font-serif text-zinc-900 mb-8">Thảo luận ({comments.length})</h2>

            <form onSubmit={handleCommentSubmit} className="mb-12 relative group">
              {replyingTo && (
                <div className="flex items-center justify-between mb-4 bg-zinc-50 border border-zinc-200 px-4 py-3 rounded-xl text-sm">
                  <span className="text-zinc-600">
                    Đang trả lời:{' '}
                    <span className="font-medium text-zinc-900">
                      {comments.find((c) => c.id === replyingTo)?.name || 'Độc giả'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="text-zinc-500 hover:text-zinc-900 text-xs uppercase tracking-widest font-bold"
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
                  className="w-full bg-transparent border-none px-2 py-1.5 min-h-[56px] focus:outline-none focus:ring-0 resize-y text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-sm md:text-base transition-colors"
                />
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-2 border-t border-zinc-200/70 dark:border-zinc-800 pt-3 px-1">
                  <div className="flex-1 max-w-xs">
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
                      className="w-full rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/60 px-3.5 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-amber-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="self-end sm:self-auto bg-zinc-950 dark:bg-amber-500 text-white dark:text-zinc-950 font-semibold px-5 py-2 rounded-full hover:bg-zinc-800 dark:hover:bg-amber-400 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 dark:disabled:text-zinc-600 disabled:cursor-not-allowed transition-all inline-flex items-center gap-1.5 text-sm"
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
                    <div className="flex space-x-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-serif font-semibold flex-shrink-0 ${
                          comment.is_admin ? 'bg-zinc-950 text-amber-400' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {comment.is_admin ? 'H' : (comment.name || 'Đ').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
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
                          className="text-xs font-semibold text-zinc-500 hover:text-amber-600 transition-colors uppercase tracking-widest"
                        >
                          Trả lời
                        </button>
                      </div>
                    </div>

                    {comments.filter((reply) => reply && reply.parent_id === comment.id).length > 0 && (
                      <div className="ml-14 space-y-6 mt-2 border-l border-zinc-200 pl-6">
                        {comments
                          .filter((reply) => reply && reply.parent_id === comment.id)
                          .map((reply) => (
                            <div key={reply.id} className="flex space-x-4">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-serif font-semibold flex-shrink-0 ${
                                  reply.is_admin
                                    ? 'bg-zinc-950 text-amber-400'
                                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                                }`}
                              >
                                {reply.is_admin ? 'H' : (reply.name || 'Đ').charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <h4 className="font-medium text-zinc-900">{reply.name || 'Độc giả'}</h4>
                                  {reply.is_admin && (
                                    <span className="text-[10px] bg-amber-500 text-zinc-950 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                      Tác giả
                                    </span>
                                  )}
                                  <span className="text-zinc-300">·</span>
                                  <span className="text-xs text-zinc-500 tabular-nums">
                                    {reply.created_at ? new Date(reply.created_at).toLocaleString('vi-VN') : 'Vừa xong'}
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

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <section className="border-t border-zinc-200 pt-16 mt-16">
            <h2 className="text-2xl font-serif text-zinc-900 mb-8">Bài viết cùng chuyên đề</h2>
            <div className="flex overflow-x-auto md:grid md:grid-cols-3 gap-6 md:gap-8 pb-8 md:pb-0 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] -mx-6 px-6 md:mx-0 md:px-0">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.id || rp.slug}
                  to={`/blog/${rp.slug}`}
                  className="group flex flex-col space-y-4 w-[300px] sm:w-[320px] md:w-auto flex-shrink-0 snap-center"
                >
                  <div className="w-full aspect-video overflow-hidden rounded-2xl bg-zinc-100 border border-zinc-200/80 dark:border-zinc-800">
                    <img
                      src={optimizeImageUrl(rp.cover_image || '/images/agenthub-cover.webp', 600)}
                      alt={rp.title}
                      width="600"
                      height="338"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                      {rp.category}
                    </span>
                    <h3 className="text-lg font-serif text-zinc-950 dark:text-zinc-100 mt-1 mb-2 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {rp.title}
                    </h3>
                    <p className="text-sm text-zinc-500 line-clamp-2">{rp.excerpt || rp.seo_description}</p>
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
