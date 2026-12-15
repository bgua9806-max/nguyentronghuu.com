import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { FADE_UP, PROJECTS_DATA, enrichProjectRecord } from '../data';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { supabase } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/imageUtils';
import { ArrowUpRight, Loader2 } from 'lucide-react';

type ProjectFilterId = 'all' | 'ai' | 'web' | 'automation' | 'growth';

const PROJECT_FILTERS: { id: ProjectFilterId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ai', label: 'AI & Multi-Agent' },
  { id: 'web', label: 'Web App & SaaS' },
  { id: 'automation', label: 'Automation & CRM' },
  { id: 'growth', label: 'Growth & Brand' },
];

function matchesProjectFilter(project: any, filter: ProjectFilterId): boolean {
  if (filter === 'all') return true;
  const haystack = `${project.category || ''} ${project.title || ''} ${(project.tech_stack || []).join(' ')}`.toLowerCase();
  switch (filter) {
    case 'ai':
      return /ai|agent|mcp|llm|bot|prompt/.test(haystack);
    case 'web':
      return /web|app|saas|workspace|3d|platform|ui|ux/.test(haystack);
    case 'automation':
      return /automation|crm|n8n|workflow|zalo|vận hành|tự động/.test(haystack);
    case 'growth':
      return /marketing|ads|seo|geo|growth|brand|thương hiệu|tăng trưởng|chiến lược/.test(haystack);
    default:
      return true;
  }
}

export default function Projects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<ProjectFilterId>('all');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        const dbProjects = (data || []).map((item) => enrichProjectRecord(item));
        const combined = [...dbProjects];
        PROJECTS_DATA.forEach((p) => {
          if (!combined.some((item) => item.slug === p.slug || item.title === p.title)) {
            combined.unshift(
              enrichProjectRecord({
                ...p,
                cover_image: p.img,
                status: 'completed',
              })
            );
          }
        });
        setProjects(combined);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setProjects(
          PROJECTS_DATA.map((p) =>
            enrichProjectRecord({
              ...p,
              cover_image: p.img,
              status: 'completed',
            })
          )
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = useMemo(
    () => projects.filter((project) => matchesProjectFilter(project, activeFilter)),
    [projects, activeFilter]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="pt-32 pb-24 md:pt-40 md:pb-32 px-6 md:px-12 xl:px-8 max-w-7xl mx-auto min-h-screen"
    >
      <SEO
        title="Dự án Web, App & AI Automation"
        description="Tuyển tập case study thực chiến về Web App, Mobile App, kiến trúc Multi-Agent AI, MCP Server và tự động hóa CRM do Nguyễn Trọng Hữu thiết kế và triển khai."
        type="collection"
        url="https://nguyentronghuu.com/projects"
        keywords="dự án công nghệ, case study AI Automation, phát triển Web App, Multi-Agent MCP, CRM doanh nghiệp"
        breadcrumbs={[
          { name: 'Trang chủ', url: 'https://nguyentronghuu.com' },
          { name: 'Dự án', url: 'https://nguyentronghuu.com/projects' },
        ]}
      />

      <motion.div
        initial="initial"
        whileInView="whileInView"
        variants={FADE_UP}
        className="mb-12 md:mb-16 max-w-4xl"
      >
        <p className="text-xs md:text-sm font-bold text-zinc-500 uppercase tracking-widest mb-6 md:mb-8">
          Tuyển tập Dự án
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif text-zinc-900 leading-[1.16] md:leading-[1.12] tracking-tight text-balance mb-6 md:mb-8">
          Sản phẩm thực, <br className="hidden md:block" />
          <span className="italic text-zinc-500 font-light">giá trị thực.</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl text-zinc-600 max-w-2xl leading-relaxed">
          Khám phá các case study tiêu biểu mình trực tiếp kiến trúc và triển khai — từ nền tảng SaaS, không gian CRM 3D đến hệ sinh thái AI Agent vận hành 24/7.
        </p>
      </motion.div>

      <search aria-label="Lọc dự án theo lĩnh vực" className="mb-10 md:mb-14">
        <div className="flex flex-wrap items-center gap-2.5">
          {PROJECT_FILTERS.map((filter) => {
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
      </search>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
        {isLoading ? (
          <div className="col-span-1 md:col-span-2 flex justify-center py-24">
            <Loader2 className="animate-spin text-amber-500" size={40} />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="col-span-1 md:col-span-2 py-24 text-center text-zinc-500">
            Chưa có dự án nào thuộc nhóm lĩnh vực này.
          </div>
        ) : (
          filteredProjects.map((project, idx) => {
            const primaryCategory = String(project.category || 'Dự án').split('/')[0].trim();
            const techStack = Array.isArray(project.tech_stack) ? project.tech_stack.slice(0, 3) : [];
            return (
              <motion.div
                key={project.id || project.slug}
                initial="initial"
                whileInView="whileInView"
                viewport={{ once: true, margin: '-50px' }}
                variants={{
                  initial: { opacity: 0, y: 30 },
                  whileInView: { opacity: 1, y: 0, transition: { duration: 0.7, delay: (idx % 2) * 0.15 } },
                }}
              >
                <Link
                  to={`/projects/${project.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 transition-all duration-500 hover:-translate-y-1 hover:border-amber-400 dark:hover:border-amber-500/60 hover:shadow-xl hover:shadow-zinc-950/5"
                >
                  <div className="relative aspect-video overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                    <img
                      src={optimizeImageUrl(project.cover_image || '/images/worktree-cover.webp', 600)}
                      alt={project.title}
                      width="800"
                      height="450"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-zinc-950/70 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                      <span className="max-w-[75%] truncate rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-900 backdrop-blur-sm">
                        {primaryCategory}
                      </span>
                      {project.year && (
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-white">
                          {project.year}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="font-serif text-xl leading-snug text-zinc-950 dark:text-zinc-100 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400 md:text-2xl">
                        {project.title}
                      </h2>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all duration-300 group-hover:border-zinc-950 group-hover:bg-zinc-950 group-hover:text-white dark:group-hover:border-amber-500 dark:group-hover:bg-amber-500 dark:group-hover:text-zinc-950">
                        <ArrowUpRight
                          size={17}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>

                    {project.seo_description && (
                      <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {project.seo_description}
                      </p>
                    )}

                    {techStack.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {techStack.map((tech: string) => (
                          <span
                            key={tech}
                            className="rounded-full border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-zinc-500 transition-colors group-hover:text-zinc-950 dark:group-hover:text-amber-400">
                      <span className="h-px w-5 bg-amber-500 transition-all duration-300 group-hover:w-8" aria-hidden="true" />
                      <span>Xem case study</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
