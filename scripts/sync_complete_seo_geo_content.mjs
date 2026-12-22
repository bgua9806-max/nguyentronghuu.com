import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import {
  ENRICHED_PROJECTS,
  ENRICHED_POSTS,
  ENTERPRISE_AI_PILLARS,
  sanitizeRichHtml,
  stripEmojis,
} from './enriched_cms_content.mjs';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

async function syncSupabase() {
  if (!supabaseUrl || !supabaseKey) {
    console.warn('Skipping live Supabase sync: missing credentials in .env');
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  let updatedProjects = 0;
  let updatedPosts = 0;
  let insertedPosts = 0;
  let updatedServices = 0;

  // 1. Update enriched projects
  for (const proj of ENRICHED_PROJECTS) {
    const payload = {
      seo_title: proj.seo_title,
      seo_description: proj.seo_description,
      tech_stack: proj.tech_stack,
      client: proj.client,
      year: proj.year,
      category: proj.category,
      content: sanitizeRichHtml(proj.content),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('projects')
      .update(payload)
      .eq('slug', proj.slug)
      .select('id, slug');
    if (error) {
      console.warn(`Project [${proj.slug}] update warning:`, error.message);
    } else if (data && data.length > 0) {
      updatedProjects += data.length;
    }
  }

  // Sanitize remaining projects in Supabase
  const { data: allProjects } = await supabase.from('projects').select('id, slug, title, seo_description, content');
  for (const row of allProjects || []) {
    const cleanedContent = sanitizeRichHtml(row.content || '');
    const cleanedTitle = stripEmojis(row.title || '');
    if (cleanedContent !== (row.content || '') || cleanedTitle !== (row.title || '')) {
      const { data } = await supabase
        .from('projects')
        .update({ title: cleanedTitle, content: cleanedContent, updated_at: new Date().toISOString() })
        .eq('id', row.id)
        .select('id');
      if (data?.length) updatedProjects += data.length;
    }
  }

  // 2. Upsert 10 Enterprise AI Pillar Articles + Update 18 enriched posts
  const pillarSlugs = new Set(ENTERPRISE_AI_PILLARS.map((p) => p.slug));

  for (const post of ENRICHED_POSTS) {
    const isPillar = pillarSlugs.has(post.slug);
    const { data: existing, error: findErr } = await supabase
      .from('posts')
      .select('id, slug')
      .eq('slug', post.slug)
      .maybeSingle();

    if (findErr) {
      console.warn(`Post [${post.slug}] lookup warning:`, findErr.message);
      continue;
    }

    if (existing) {
      const updatePayload = {
        title: stripEmojis(post.title),
        seo_title: post.seo_title,
        seo_description: post.seo_description,
        excerpt: post.excerpt,
        content: sanitizeRichHtml(post.content),
        updated_at: post.updated_at || new Date().toISOString(),
        ...(isPillar
          ? {
              category: post.category,
              cover_image: post.cover_image,
              status: 'published',
              created_at: post.created_at,
            }
          : {}),
      };
      const { data, error } = await supabase
        .from('posts')
        .update(updatePayload)
        .eq('id', existing.id)
        .select('id');
      if (error) {
        console.warn(`Post [${post.slug}] update warning:`, error.message);
      } else if (data?.length) {
        updatedPosts += data.length;
      }
    } else if (isPillar) {
      const insertPayload = {
        slug: post.slug,
        title: stripEmojis(post.title),
        category: post.category,
        cover_image: post.cover_image,
        seo_title: post.seo_title,
        seo_description: post.seo_description,
        excerpt: post.excerpt,
        content: sanitizeRichHtml(post.content),
        status: 'published',
        views: 0,
        likes: 0,
        created_at: post.created_at,
        updated_at: post.updated_at || post.created_at,
      };
      const { data, error } = await supabase
        .from('posts')
        .insert([insertPayload])
        .select('id');
      if (error) {
        console.error(`Post [${post.slug}] insert error:`, error.message);
      } else if (data?.length) {
        insertedPosts += data.length;
      }
    }
  }

  // Sanitize any remaining posts in Supabase
  const { data: allPosts } = await supabase.from('posts').select('id, slug, title, excerpt, seo_description, content');
  for (const row of allPosts || []) {
    const cleanedContent = sanitizeRichHtml(row.content || '');
    const cleanedTitle = stripEmojis(row.title || '');
    const cleanedExcerpt = stripEmojis(row.excerpt || '');
    if (
      cleanedContent !== (row.content || '') ||
      cleanedTitle !== (row.title || '') ||
      cleanedExcerpt !== (row.excerpt || '')
    ) {
      const { data } = await supabase
        .from('posts')
        .update({
          title: cleanedTitle,
          excerpt: cleanedExcerpt || row.excerpt,
          content: cleanedContent,
          updated_at: new Date().toISOString(),
        })
        .eq('id', row.id)
        .select('id');
      if (data?.length) updatedPosts += data.length;
    }
  }

  // 3. Sanitize services in Supabase
  const { data: allServices } = await supabase.from('services').select('id, slug, title, description, content');
  for (const svc of allServices || []) {
    const cleanedContent = sanitizeRichHtml(svc.content || '');
    const cleanedTitle = stripEmojis(svc.title || '');
    const cleanedDesc = stripEmojis(svc.description || '');
    if (
      cleanedContent !== (svc.content || '') ||
      cleanedTitle !== (svc.title || '') ||
      cleanedDesc !== (svc.description || '')
    ) {
      const { data } = await supabase
        .from('services')
        .update({
          title: cleanedTitle,
          description: cleanedDesc,
          content: cleanedContent,
          updated_at: new Date().toISOString(),
        })
        .eq('id', svc.id)
        .select('id');
      if (data?.length) updatedServices += data.length;
    }
  }

  console.log(
    `Supabase live sync summary: projects_updated=${updatedProjects}, posts_inserted=${insertedPosts}, posts_updated=${updatedPosts}, services_updated=${updatedServices}`
  );
}

async function updateLocalDataTs() {
  const dataPath = path.resolve('src/data.ts');
  const rawSrc = fs.readFileSync(dataPath, 'utf8');
  const blogMatch = rawSrc.match(/export const BLOG_POSTS = (\[[\s\S]*?\]);\s*export const PROJECTS_DATA =/);
  const projMatch = rawSrc.match(/export const PROJECTS_DATA = (\[[\s\S]*?\]);\s*const POSTS_BY_SLUG =/);
  if (!blogMatch || !projMatch) {
    throw new Error('Could not parse BLOG_POSTS / PROJECTS_DATA arrays from src/data.ts');
  }
  const mod = {
    BLOG_POSTS: JSON.parse(blogMatch[1]),
    PROJECTS_DATA: JSON.parse(projMatch[1]),
  };

  const enrichedPostsBySlug = new Map(ENRICHED_POSTS.map((p) => [p.slug, p]));
  const enrichedPostsById = new Map(ENRICHED_POSTS.map((p) => [p.id, p]));
  const enrichedProjectsById = new Map(ENRICHED_PROJECTS.map((p) => [p.id, p]));
  const pillarSlugs = new Set(ENTERPRISE_AI_PILLARS.map((p) => p.slug));

  const existingNonPillarPosts = mod.BLOG_POSTS.filter((p) => !pillarSlugs.has(p.slug)).map((post) => {
    const rich = enrichedPostsBySlug.get(post.slug) || enrichedPostsById.get(post.id);
    if (rich) {
      return {
        ...post,
        title: stripEmojis(rich.title || post.title),
        slug: rich.slug,
        seo_title: rich.seo_title,
        seo_description: rich.seo_description,
        excerpt: rich.excerpt,
        content: sanitizeRichHtml(rich.content),
      };
    }
    return {
      ...post,
      title: stripEmojis(post.title),
      excerpt: post.excerpt ? stripEmojis(post.excerpt) : post.excerpt,
      content: sanitizeRichHtml(post.content),
    };
  });

  // Sort pillars newest-first so latest pillars lead BLOG_POSTS cleanly
  const formattedPillars = [...ENTERPRISE_AI_PILLARS]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((p) => ({
      id: p.id,
      title: stripEmojis(p.title),
      slug: p.slug,
      date: new Date(p.created_at).toLocaleDateString('vi-VN'),
      created_at: p.created_at,
      updated_at: p.updated_at,
      category: p.category,
      img: p.cover_image,
      cover_image: p.cover_image,
      seo_title: p.seo_title,
      seo_description: p.seo_description,
      excerpt: p.excerpt,
      content: sanitizeRichHtml(p.content),
    }));

  const updatedBlogPosts = [...formattedPillars, ...existingNonPillarPosts];

  const updatedProjectsData = mod.PROJECTS_DATA.map((proj) => {
    const rich = enrichedProjectsById.get(proj.id);
    if (rich) {
      return {
        ...proj,
        slug: rich.slug,
        title: rich.title,
        category: rich.category,
        client: rich.client,
        year: rich.year,
        link: rich.link || proj.link,
        seo_title: rich.seo_title,
        seo_description: rich.seo_description,
        description: rich.seo_description,
        tech_stack: rich.tech_stack,
        content: sanitizeRichHtml(rich.content),
      };
    }
    return {
      ...proj,
      title: stripEmojis(proj.title),
      description: stripEmojis(proj.description || ''),
      seo_description: stripEmojis(proj.seo_description || proj.description || ''),
      content: sanitizeRichHtml(proj.content || ''),
    };
  });

  const outputSource = `export const BLOG_POSTS = ${JSON.stringify(updatedBlogPosts, null, 2)};

export const PROJECTS_DATA = ${JSON.stringify(updatedProjectsData, null, 2)};

const POSTS_BY_SLUG = new Map<string, (typeof BLOG_POSTS)[number]>(
  BLOG_POSTS.filter((p) => Boolean(p.slug)).map((p) => [p.slug as string, p])
);

const PROJECTS_BY_SLUG = new Map<string, (typeof PROJECTS_DATA)[number]>(
  PROJECTS_DATA.filter((p) => Boolean(p.slug)).map((p) => [p.slug as string, p])
);

export function enrichPostRecord(post: any) {
  if (!post) return post;
  const fallback = post.slug ? POSTS_BY_SLUG.get(post.slug) : undefined;
  if (!fallback) return post;
  const dbContent = String(post.content || '');
  return {
    ...post,
    title: post.title || fallback.title,
    seo_title: post.seo_title || (fallback as any).seo_title || post.title,
    seo_description: post.seo_description || (fallback as any).seo_description || fallback.excerpt || post.excerpt,
    excerpt: post.excerpt || fallback.excerpt || (fallback as any).seo_description,
    cover_image: post.cover_image || (fallback as any).cover_image || fallback.img,
    content: dbContent.length >= 2000 ? dbContent : fallback.content,
  };
}

export function enrichProjectRecord(project: any) {
  if (!project) return project;
  const fallback = project.slug ? PROJECTS_BY_SLUG.get(project.slug) : undefined;
  if (!fallback) return project;
  const dbContent = String(project.content || '');
  return {
    ...project,
    seo_title: project.seo_title || (fallback as any).seo_title || project.title,
    seo_description: project.seo_description || (fallback as any).seo_description || fallback.description,
    cover_image: project.cover_image || fallback.img,
    client: project.client || fallback.client,
    year: project.year || fallback.year,
    tech_stack: Array.isArray(project.tech_stack) && project.tech_stack.length > 0
      ? project.tech_stack
      : (fallback as any).tech_stack || [],
    content: dbContent.length >= 2000 ? dbContent : (fallback as any).content || dbContent,
  };
}

export { FADE_UP, STAGGER, STAGGER_ITEM, SOCIAL_LINKS, COPYRIGHT_TEXT } from './constants';
`;

  fs.writeFileSync(dataPath, outputSource, 'utf8');
  console.log(`Updated src/data.ts (${updatedBlogPosts.length} posts, ${updatedProjectsData.length} projects).`);
}

await syncSupabase();
await updateLocalDataTs();
