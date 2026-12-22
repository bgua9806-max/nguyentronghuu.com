export const FADE_UP = {
  initial: { opacity: 0, y: 16 },
  whileInView: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
  },
  viewport: { once: true, margin: "-40px" }
};

export const STAGGER = {
  initial: { opacity: 0 },
  whileInView: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  },
  viewport: { once: true, margin: "-40px" }
};

export const STAGGER_ITEM = {
  initial: { opacity: 0, y: 14 },
  whileInView: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
  }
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
    id: 35,
    title: "Điều Hành Doanh Nghiệp Toàn Diện Ngay Trên Zalo Với Worktree X: Khi Nhóm Chat Trở Thành Bàn Điều Khiển Hệ Thống Quản Trị",
    slug: "dieu-hanh-doanh-nghiep-toan-dien-tren-zalo-voi-worktree-x",
    category: "Worktree X & Zalo Operations",
    cover_image: "/images/worktree-blog-zalo-command-center.webp",
    created_at: "2026-12-22T14:30:00.000Z",
    reading_minutes: 9
  },
  {
    id: 34,
    title: "Tự Động Hóa Báo Cáo Word, Excel, Slide 16:9 & Cấp Phòng Google Meet Dưới 15ms Ngay Trong Nhóm Zalo Cùng Worktree X",
    slug: "tu-dong-hoa-bao-cao-dieu-hanh-word-excel-slide-lich-hop-google-meet-tren-zalo-worktree-x",
    category: "Worktree X & Executive Automation",
    cover_image: "/images/worktree-blog-reports-schedules-meet.webp",
    created_at: "2026-12-22T13:00:00.000Z",
    reading_minutes: 8
  },
  {
    id: 33,
    title: "Quản Trị Đa Nhóm Zalo, Tường Lửa Phân Quyền 5 Cấp & Đồng Bộ Kép Hồ Sơ Khách Hàng Trên Worktree X",
    slug: "quan-tri-phan-quyen-bao-mat-nhom-zalo-danh-ba-khach-hang-sandbox-worktree-x",
    category: "Worktree X & Governance Security",
    cover_image: "/images/worktree-blog-zalo-governance-crm.webp",
    created_at: "2026-12-22T11:30:00.000Z",
    reading_minutes: 8
  }
];
