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
    id: 12,
    title: 'Worktree X: Hệ điều hành Công việc AI Song Động Cơ, Trợ Lý Zalo 2 Chiều & "Bộ Não Số 2" Doanh Nghiệp',
    slug: "worktree-x",
    category: "AI Workspace / Bidirectional Zalo Bot / MCP & Knowledge Hub",
    year: "2026",
    cover_image: "/images/worktree-x-cover.webp",
    seo_description: "Không gian điều hành công việc Zero-Framework tốc độ tức thì tích hợp AI Song Động Cơ (Claude Code + Google Antigravity), Trợ lý Zalo 2 chiều tự nhiên, Kho tri thức FTS5 phân quyền 5 cấp, tự xuất báo cáo Word/Excel/PPTX 16:9 và cấp phòng Google Meet công khai dưới 15ms."
  },
  {
    id: 14,
    title: "MausBot × HaLong Social: Hệ sinh thái Điều phối Đa Tác Tử 24/7 qua MCP, CSKH AI & Tự Động Hóa Đa Kênh",
    slug: "mausbot-halong-social",
    category: "Multi-Agent AI / MCP Orchestration / Omnichannel CRM",
    year: "2026",
    cover_image: "/images/mausbot-halong-cover.webp",
    seo_description: "Kiến trúc 2 tầng kết nối MausBot Orchestrator với hệ thống quản trị HaLong Social qua 48 MCP Tools: vận hành dàn AI Agent 24/7 với 91% Cache Reads, tự xử lý 96% hội thoại, lên đơn nháp B2B chờ duyệt và xuất bản 371 bài/tuần an toàn."
  },
  {
    id: 13,
    title: "AgentHub: Không gian Làm việc AI Đa Tác Tử, Kho Tri Thức RAG & Chat Nội Bộ Doanh Nghiệp",
    slug: "agent-hub",
    category: "AI Workspace / Multi-Agent System / Enterprise RAG",
    year: "2026",
    cover_image: "/images/agenthub-cover.webp",
    seo_description: "Nền tảng AI Workspace hợp nhất đội ngũ 6+ trợ lý AI chuyên biệt theo phòng ban, Kho tri thức RAG tiếng Việt, Trình tạo & đọc tài liệu Word/Excel trực tiếp và Chat nội bộ nhóm tích hợp phê duyệt Webhook 2 chiều bảo mật HMAC-SHA256."
  }
];

export const FALLBACK_LATEST_POSTS = [
  {
    id: 19,
    title: 'Bên Trong Kiến Trúc Worktree X Thế Hệ Mới: Hợp Nhất Quản Trị Dự Án, AI Song Động Cơ, Zalo 2 Chiều & "Bộ Não Số 2" FTS5',
    slug: "worktree-x-he-thong-dieu-hanh-cong-viec-da-doanh-nghiep",
    category: "AI Workspace & Architecture",
    cover_image: "/images/worktree-x-blog-cover.webp",
    created_at: "2026-12-15T16:30:00.000Z",
    reading_minutes: 8
  },
  {
    id: 21,
    title: "Giải Mã Kiến Trúc Chạy AI Agent 24/7 Mà Không 'Đốt' Token: Kết Hợp MausBot, Giao Thức MCP & Hệ Thống Quản Trị Riêng",
    slug: "kien-truc-mausbot-mcp-van-hanh-ai-agent-24-7-tiet-kiem-token",
    category: "AI Architecture & MCP",
    cover_image: "/images/mausbot-halong-blog-cover.webp",
    created_at: "2026-12-15T00:00:00.000Z",
    reading_minutes: 7
  },
  {
    id: 20,
    title: "AgentHub: Kiến tạo Không gian Làm việc AI Đa Tác Tử, Kho Tri Thức RAG & Phê Duyệt Tự Động Cho Doanh Nghiệp",
    slug: "agent-hub-khong-gian-lam-viec-ai-da-tac-tu-cho-doanh-nghiep",
    category: "AI Agent & SaaS",
    cover_image: "/images/agenthub-cover.webp",
    created_at: "2026-10-28T00:00:00.000Z",
    reading_minutes: 6
  }
];
