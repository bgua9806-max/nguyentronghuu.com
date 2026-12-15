export const FADE_UP = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
};

export const STAGGER = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-100px" },
  transition: { staggerChildren: 0.15 }
};

export const STAGGER_ITEM = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
};

export const SOCIAL_LINKS = [
  {
    name: "Facebook",
    url: "https://www.facebook.com/nguyen.trong.huu.838820/?locale=vi_VN",
    type: "external"
  },
  {
    name: "Zalo",
    url: "https://zalo.me/0845555851",
    type: "external"
  },
  {
    name: "0845555851",
    url: "tel:0845555851",
    type: "phone"
  },
  {
    name: "nguyentronghuu1905@gmail.com",
    url: "mailto:nguyentronghuu1905@gmail.com",
    type: "email"
  }
];

export const COPYRIGHT_TEXT = `© ${new Date().getFullYear()} Nguyễn Trọng Hữu. Mọi quyền được bảo lưu.`;

export const FALLBACK_FEATURED_PROJECTS = [
  {
    id: 13,
    title: "AgentHub: Không gian Làm việc AI Đa Tác Tử, Kho Tri Thức RAG & Chat Nội Bộ Doanh Nghiệp",
    slug: "agent-hub",
    category: "AI Workspace / Multi-Agent System / Enterprise RAG",
    year: "2026",
    cover_image: "/images/agenthub-cover.webp",
    seo_description: "Nền tảng AI Workspace hợp nhất đội ngũ 6+ trợ lý AI chuyên biệt theo phòng ban, Kho tri thức RAG tiếng Việt, Trình tạo & đọc tài liệu Word/Excel trực tiếp và Chat nội bộ nhóm tích hợp phê duyệt Webhook 2 chiều bảo mật HMAC-SHA256."
  },
  {
    id: 12,
    title: "WorkTree X: Hệ thống Điều hành Công việc & Quản trị Đa Doanh nghiệp",
    slug: "worktree-x",
    category: "Web App / Multi-Tenant SaaS / Enterprise Workspace",
    year: "2026",
    cover_image: "/images/worktree-cover.webp",
    seo_description: "Không gian điều hành công việc, quản lý dự án & phân quyền đa cấp theo cây tổ chức, tích hợp 7 chế độ xem trực quan, đồng bộ Realtime và kiến trúc bảo mật Multi-Tenant chuẩn SaaS."
  },
  {
    id: 11,
    title: "FourLand CRM 3D: Hệ thống Quản trị BĐS Trực quan",
    slug: "fourland-crm-3d",
    category: "Web App / PropTech / 3D CRM",
    year: "2026",
    cover_image: "https://img.youtube.com/vi/D4aL51eg7k0/maxresdefault.jpg",
    seo_description: "Hệ thống quản lý khách hàng và giỏ hàng bất động sản trực quan thế hệ mới, định hướng hành động cho sale, không gian 3D, tự khớp khách và căn thông minh."
  }
];

export const FALLBACK_LATEST_POSTS = [
  {
    id: 20,
    title: "AgentHub: Kiến tạo Không gian Làm việc AI Đa Tác Tử, Kho Tri Thức RAG & Phê Duyệt Tự Động Cho Doanh Nghiệp",
    slug: "agent-hub-khong-gian-lam-viec-ai-da-tac-tu-cho-doanh-nghiep",
    category: "AI Agent & SaaS",
    cover_image: "/images/agenthub-cover.webp",
    created_at: "2026-10-28T00:00:00.000Z",
    reading_minutes: 6
  },
  {
    id: 19,
    title: "WorkTree X: Hành trình xây dựng không gian điều hành công việc và quản trị doanh nghiệp chuẩn Multi-Tenant SaaS",
    slug: "worktree-x-he-thong-dieu-hanh-cong-viec-da-doanh-nghiep",
    category: "Product & SaaS",
    cover_image: "/images/worktree-cover.webp",
    created_at: "2026-09-23T00:00:00.000Z",
    reading_minutes: 6
  },
  {
    id: 4,
    title: "AI Agent là gì? Tại sao doanh nghiệp Việt Nam cần triển khai ngay trong 2024",
    slug: "4",
    category: "AI Agent",
    cover_image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=75&w=600",
    created_at: "2024-06-20T00:00:00.000Z",
    reading_minutes: 4
  }
];
