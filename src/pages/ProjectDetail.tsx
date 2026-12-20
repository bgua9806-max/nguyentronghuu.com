import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'motion/react';
import { STAGGER, STAGGER_ITEM, PROJECTS_DATA, enrichProjectRecord } from '../data';
import {
  ArrowLeft,
  ArrowUpRight,
  Share2,
  Loader2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ExternalLink,
} from 'lucide-react';
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { supabase } from '../lib/supabase';
import { cleanEditorialHtml, decodeHtmlEntities } from '../lib/contentUtils';
import { optimizeImageUrl } from '../lib/imageUtils';

const getYouTubeId = (url?: string): string | null => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
};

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

const prepareCaseStudyContent = (value = '') => {
  const toc: { id: string; label: string; level: number }[] = [];
  const usedIds = new Map<string, number>();
  const html = cleanEditorialHtml(value).replace(
    /<h([234])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level, attributes, innerHtml) => {
      const numLevel = Number(level);
      const label = decodeHtmlEntities(String(innerHtml).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      if (!label) return _match;
      const baseId = headingSlug(label) || `muc-${toc.length + 1}`;
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
      const cleanAttributes = String(attributes).replace(/\s+id=(['"])[\s\S]*?\1/gi, '');
      if (numLevel <= 3) {
        toc.push({ id, label, level: numLevel });
      }
      return `<h${level}${cleanAttributes} id="${id}">${innerHtml}</h${level}>`;
    }
  );
  return { html, toc };
};

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [shareText, setShareText] = useState('Chia sẻ dự án');
  const [relatedProjects, setRelatedProjects] = useState<any[]>([]);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [project]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      videoRef.current.requestFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const fetchProject = async () => {
      setIsPlayingVideo(false);
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('slug', slug)
          .single();

        if (!error && data) {
          setProject(enrichProjectRecord(data));
          const { data: relatedData } = await supabase
            .from('projects')
            .select('*')
            .eq('status', 'completed')
            .neq('id', data.id)
            .limit(2)
            .order('created_at', { ascending: false });
          setRelatedProjects((relatedData || []).map((item) => enrichProjectRecord(item)));
        } else {
          const staticProject = PROJECTS_DATA.find((p) => p.slug === slug);
          if (staticProject) {
            setProject(
              enrichProjectRecord({
                ...staticProject,
                cover_image: staticProject.img,
                seo_title: `${staticProject.title} | Nguyễn Trọng Hữu`,
                seo_description: staticProject.description,
                tech_stack: staticProject.tech_stack || [],
                content: staticProject.content || '',
              })
            );
            setRelatedProjects(
              PROJECTS_DATA.filter((p) => p.slug !== slug)
                .slice(0, 2)
                .map((p) =>
                  enrichProjectRecord({
                    ...p,
                    cover_image: p.img,
                  })
                )
            );
          } else {
            throw error || new Error('Project not found');
          }
        }
      } catch (error) {
        console.error('Error fetching project:', error);
        const staticProject = PROJECTS_DATA.find((p) => p.slug === slug);
        if (staticProject) {
          setProject(
            enrichProjectRecord({
              ...staticProject,
              cover_image: staticProject.img,
              seo_title: `${staticProject.title} | Nguyễn Trọng Hữu`,
              seo_description: staticProject.description,
              tech_stack: staticProject.tech_stack || [],
              content: staticProject.content || '',
            })
          );
          setRelatedProjects(
            PROJECTS_DATA.filter((p) => p.slug !== slug)
              .slice(0, 2)
              .map((p) =>
                enrichProjectRecord({
                  ...p,
                  cover_image: p.img,
                })
              )
          );
        } else {
          navigate('/projects');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) fetchProject();
  }, [slug, navigate]);

  const preparedCaseStudy = useMemo(
    () => prepareCaseStudyContent(project?.content || ''),
    [project?.content]
  );

  useEffect(() => {
    if (isLoading || !project || !window.location.hash) return;
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const el = document.getElementById(targetId);
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isLoading, project?.slug]);

  useEffect(() => {
    if (!preparedCaseStudy.toc.length) return;
    setActiveHeadingId(preparedCaseStudy.toc[0].id);

    let rafPending = false;
    const updateActiveHeading = () => {
      rafPending = false;
      const threshold = 180;
      let currentId = preparedCaseStudy.toc[0].id;
      for (const item of preparedCaseStudy.toc) {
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
  }, [preparedCaseStudy.toc]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 size={40} className="text-amber-500 animate-spin mb-4" />
        <p className="text-zinc-500 font-medium">Đang tải dự án...</p>
      </div>
    );
  }

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareText('Đã chép link!');
    setTimeout(() => setShareText('Chia sẻ dự án'), 2000);
  };

  const youtubeId = getYouTubeId(project.link);
  const categoryTags = String(project.category || 'Dự án')
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="pt-28 pb-20 md:pt-40 md:pb-32 px-5 sm:px-6 md:px-12 lg:px-8 max-w-6xl mx-auto min-h-screen"
    >
      <SEO
        title={project.seo_title || project.title}
        description={project.seo_description || `Dự án: ${project.title} của Nguyễn Trọng Hữu`}
        type="project"
        image={project.cover_image}
        url={`https://nguyentronghuu.com/projects/${project.slug}`}
        year={project.year}
        articleSection={project.category}
        keywordsList={Array.isArray(project.tech_stack) ? project.tech_stack : undefined}
        breadcrumbs={[
          { name: 'Trang chủ', url: 'https://nguyentronghuu.com' },
          { name: 'Dự án', url: 'https://nguyentronghuu.com/projects' },
          { name: project.title, url: `https://nguyentronghuu.com/projects/${project.slug}` },
        ]}
      />

      <Link
        to="/projects"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-950 dark:hover:text-white transition-colors mb-8 md:mb-12"
      >
        <ArrowLeft size={16} />
        <span>Trở lại Dự án</span>
      </Link>

      <motion.div variants={STAGGER} initial="initial" animate="whileInView">
        {/* Case Study Header */}
        <motion.header variants={STAGGER_ITEM} className="mb-10 md:mb-14 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {categoryTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-zinc-100 dark:bg-zinc-800/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200"
              >
                {tag}
              </span>
            ))}
            {project.year && (
              <span className="rounded-full border border-zinc-200/80 dark:border-zinc-800 px-3 py-1 text-xs font-semibold tabular-nums text-zinc-600 dark:text-zinc-400">
                {project.year}
              </span>
            )}
            {youtubeId && (
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                <span>Video Demo Walkthrough</span>
              </span>
            )}
          </div>

          <h1 className="text-[clamp(1.85rem,1.3rem+2.5vw,3.5rem)] font-serif text-zinc-900 mb-5 md:mb-7 leading-[1.18] tracking-tight text-balance">
            {project.title}
          </h1>

          {project.seo_description && (
            <p
              id="tom-tat-nhanh"
              className="text-base sm:text-lg md:text-xl text-zinc-600 leading-relaxed max-w-[68ch]"
            >
              {project.seo_description}
            </p>
          )}
        </motion.header>

        {/* Hero Media */}
        <motion.div variants={STAGGER_ITEM} className="w-full mb-12 md:mb-20">
          {slug === 'fourland-crm-3d' ? (
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-zinc-950/60 group">
              <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/90 px-4 py-2.5 sm:py-3">
                <div className="flex items-center space-x-2" aria-hidden="true">
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-red-500/80 inline-block" />
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-yellow-500/80 inline-block" />
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-emerald-500/80 inline-block" />
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-md bg-zinc-950/60 px-4 py-1 text-xs text-zinc-400 border border-zinc-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>app.fourland.vn · 3D Real Estate CRM Space</span>
                </div>
                <a
                  href="https://youtu.be/D4aL51eg7k0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                  <span>Mở YouTube</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>

              <div className="relative aspect-video w-full bg-zinc-950">
                <video
                  ref={videoRef}
                  src="/videos/fourland-crm-3d.mp4"
                  poster="https://img.youtube.com/vi/D4aL51eg7k0/maxresdefault.jpg"
                  muted={isMuted}
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5 bg-gradient-to-t from-zinc-950/95 via-zinc-950/45 to-transparent flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-2.5 w-2.5 shrink-0 rounded-full ${
                        isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`}
                    />
                    <span className="truncate text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-200">
                      {isPlaying ? 'Đang phát Demo' : 'Tạm dừng'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video'}
                      className="flex min-h-11 min-w-11 sm:min-h-10 sm:min-w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all hover:bg-white/25 border border-white/15"
                    >
                      {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5 fill-white" />}
                    </button>

                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                      className="flex items-center gap-1.5 min-h-11 sm:min-h-10 px-3.5 rounded-full bg-white/15 text-white backdrop-blur-md transition-all hover:bg-white/25 border border-white/15 text-xs font-medium"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX size={16} className="text-amber-400" />
                          <span className="text-zinc-200">Bật tiếng</span>
                        </>
                      ) : (
                        <>
                          <Volume2 size={16} className="text-emerald-400" />
                          <span className="text-zinc-200">Đang bật</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label="Xem toàn màn hình"
                      className="hidden sm:flex min-h-10 min-w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all hover:bg-white/25 border border-white/15"
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : youtubeId ? (
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-zinc-950/60">
              <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/90 px-4 py-2.5 sm:py-3">
                <div className="flex items-center space-x-2" aria-hidden="true">
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-red-500/80 inline-block" />
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-yellow-500/80 inline-block" />
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-emerald-500/80 inline-block" />
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-md bg-zinc-950/60 px-4 py-1 text-xs text-zinc-400 border border-zinc-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>
                    {slug === 'worktree-x'
                      ? 'worktree.nguyentronghuu.com · Enterprise Workspace'
                      : `${project.slug}.demo`}
                  </span>
                </div>
                <a
                  href={`https://youtu.be/${youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                  <span>Mở YouTube</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>

              <div className="relative aspect-video w-full bg-zinc-950 overflow-hidden">
                {isPlayingVideo ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
                    title={project.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <div className="group relative h-full w-full cursor-pointer" onClick={() => setIsPlayingVideo(true)}>
                    <img
                      src={
                        project.cover_image
                          ? optimizeImageUrl(project.cover_image, 1200)
                          : `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`
                      }
                      alt={project.title}
                      width="1280"
                      height="720"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent transition-opacity group-hover:opacity-60" />

                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
                      <button
                        type="button"
                        aria-label="Phát video demo"
                        className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md border border-white/30 shadow-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-zinc-950 group-hover:border-amber-400"
                      >
                        <Play size={26} className="ml-1 fill-current" />
                      </button>
                      <div className="inline-flex items-center gap-2 rounded-full bg-zinc-950/85 px-4 py-1.5 text-xs font-medium tracking-wide text-zinc-200 backdrop-blur-md border border-white/10 shadow-lg">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                        <span>Xem Video Demo Walkthrough</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="w-full aspect-video bg-zinc-100 dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 shadow-lg shadow-zinc-950/5">
              <img
                src={optimizeImageUrl(project.cover_image || '/images/worktree-cover.webp', 1200)}
                alt={project.title}
                width="1200"
                height="675"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </motion.div>

        {/* Main Case Study Grid: Sticky Architectural Spec Sidebar on Desktop + Optimal Measure Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto no-scrollbar space-y-5">
            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/70 p-4 sm:p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400 mb-3.5">
                Hồ sơ kỹ thuật dự án
              </p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 text-sm">
                {project.client && (
                  <div className="sm:col-span-2 lg:col-span-1 border-b border-zinc-200/70 dark:border-zinc-800 pb-3.5">
                    <dt className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                      Khách hàng / Hệ thống
                    </dt>
                    <dd className="font-medium text-zinc-900 dark:text-zinc-100 leading-snug">{project.client}</dd>
                  </div>
                )}

                {project.year && (
                  <div className="border-b border-zinc-200/70 dark:border-zinc-800 pb-3.5">
                    <dt className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                      Năm triển khai
                    </dt>
                    <dd className="font-medium tabular-nums text-zinc-900 dark:text-zinc-100">{project.year}</dd>
                  </div>
                )}

                {(project.link || slug === 'worktree-x') && (
                  <div className="border-b border-zinc-200/70 dark:border-zinc-800 pb-3.5">
                    <dt className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Trải nghiệm &amp; Liên kết
                    </dt>
                    <dd className="flex flex-col gap-2">
                      {slug === 'worktree-x' && (
                        <a
                          href="https://worktree.nguyentronghuu.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-zinc-950 dark:text-zinc-100 hover:text-amber-700 dark:hover:text-amber-400 font-semibold underline underline-offset-4 text-sm"
                        >
                          <span>Mở Workspace thực tế</span>
                          <ExternalLink size={13} />
                        </a>
                      )}
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 hover:text-amber-600 font-semibold underline underline-offset-4 text-sm"
                        >
                          <span>{youtubeId ? 'Xem Demo trên YouTube' : 'Xem sản phẩm thực tế'}</span>
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </dd>
                  </div>
                )}

                {Array.isArray(project.tech_stack) && project.tech_stack.length > 0 && (
                  <div className="sm:col-span-2 lg:col-span-1 pt-0.5">
                    <dt className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2.5">
                      Công nghệ &amp; Kiến trúc
                    </dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {project.tech_stack.map((tech: string, i: number) => (
                        <span
                          key={i}
                          className="inline-block rounded-full border border-zinc-200/80 dark:border-zinc-700/80 bg-white dark:bg-zinc-800/90 px-3 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Desktop Sticky Case Study Outline */}
            {preparedCaseStudy.toc.length > 1 && (
              <nav
                aria-label="Mục lục Case Study"
                className="hidden lg:block rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5"
              >
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">
                  Cấu trúc Case Study
                </p>
                <div className="space-y-1 border-l border-zinc-200 dark:border-zinc-800">
                  {preparedCaseStudy.toc.map((item) => {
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
                </div>
              </nav>
            )}
          </aside>

          <div className="lg:col-span-8 min-w-0 space-y-10 md:space-y-14">
            {/* Mobile Collapsible Case Study Outline */}
            {preparedCaseStudy.toc.length > 1 && (
              <details className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-4 lg:hidden">
                <summary className="cursor-pointer text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Mục lục Case Study ({preparedCaseStudy.toc.length} phần)
                </summary>
                <nav className="mt-3 space-y-1 border-t border-zinc-200/80 dark:border-zinc-800 pt-3" aria-label="Mục lục Case Study trên điện thoại">
                  {preparedCaseStudy.toc.map((item) => (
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

            <motion.div
              variants={STAGGER_ITEM}
              className="prose md:prose-lg prose-zinc dark:prose-invert max-w-[74ch] text-base md:text-[1.0625rem] text-zinc-700 dark:text-zinc-300 leading-[1.78] prose-headings:scroll-mt-28 prose-a:text-amber-700 dark:prose-a:text-amber-400"
            >
              {preparedCaseStudy.html ? (
                <div dangerouslySetInnerHTML={{ __html: preparedCaseStudy.html }} />
              ) : (
                <p className="italic text-zinc-500">Đang cập nhật chi tiết dự án...</p>
              )}
            </motion.div>

            <aside className="max-w-[74ch] rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-5 text-sm leading-relaxed text-zinc-600">
              <strong className="text-zinc-900">Phạm vi công bố:</strong> Nội dung case study mô tả kiến trúc và phạm vi thông tin được phép chia sẻ. Tên khách hàng hoặc dữ liệu nhạy cảm có thể được khái quát hóa; kết quả định lượng áp dụng trong bối cảnh và thời gian nêu trong dự án.{' '}
              <Link to="/editorial-policy" className="font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-4">
                Xem nguyên tắc công bố
              </Link>
              .
            </aside>

            <div className="max-w-[74ch] pt-6 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-transparent text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-400 dark:hover:border-amber-500/60 hover:text-zinc-950 dark:hover:text-white transition-colors"
              >
                <Share2 size={16} />
                <span>{shareText}</span>
              </button>

              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-zinc-950 dark:bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white dark:text-zinc-950 transition-colors hover:bg-zinc-800 dark:hover:bg-amber-400"
              >
                <span>Trao đổi bài toán tương tự</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Related Projects Section (Zero mobile negative-margin overflow) */}
      {relatedProjects.length > 0 && (
        <section className="border-t border-zinc-200/80 dark:border-zinc-800 pt-14 mt-16 md:pt-20 md:mt-24">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="text-2xl md:text-3xl font-serif text-zinc-900">Dự án tiêu biểu khác</h2>
            <Link
              to="/projects"
              className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-400 underline underline-offset-4"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            {relatedProjects.map((rp) => {
              const rpCategory = String(rp.category || 'Dự án').split('/')[0].trim();
              return (
                <Link
                  key={rp.id || rp.slug}
                  to={`/projects/${rp.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 dark:hover:border-amber-500/60"
                >
                  <div className="w-full aspect-video overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                    <img
                      src={optimizeImageUrl(rp.cover_image || '/images/worktree-cover.webp', 640)}
                      alt={rp.title}
                      width="640"
                      height="360"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                        {rpCategory}
                      </span>
                      {rp.year && (
                        <>
                          <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                          <span className="text-xs font-medium tabular-nums text-zinc-500">{rp.year}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-serif text-zinc-950 dark:text-zinc-100 mb-2 leading-snug group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {rp.title}
                    </h3>
                    {rp.seo_description && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {rp.seo_description}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </motion.article>
  );
}
