import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('public/images');
const SANDBOX_DIR =
  'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\26401c45-3360-48a4-90d1-4a27432aa652\\browser_sandbox\\screenshots';

const SCREENSHOT_JOBS = [
  { src: 'step_5_shot_1.png', out: 'worktree-zalo-ops-overview-light.webp' },
  { src: 'step_31_shot_1.png', out: 'worktree-zalo-ops-ai-briefing.webp' },
  { src: 'step_9_shot_1.png', out: 'worktree-zalo-ops-team-chat.webp' },
  { src: 'step_23_shot_2.png', out: 'worktree-zalo-ops-task-drawer.webp' },
  { src: 'step_29_shot_1.png', out: 'worktree-zalo-ops-daily-checkin.webp' },
  { src: 'step_17_shot_1.png', out: 'worktree-zalo-ops-recurring.webp' },
  { src: 'step_13_shot_1.png', out: 'worktree-zalo-ops-notifications.webp' },
  { src: 'step_21_shot_1.png', out: 'worktree-zalo-ops-rbac-matrix.webp' },
  { src: 'step_48_shot_4.png', out: 'worktree-zalo-ops-dark-ai-org.webp' },
  { src: 'step_7_shot_5.png', out: 'worktree-zalo-ops-workload.webp' },
  { src: 'step_7_shot_3.png', out: 'worktree-zalo-ops-gantt-timeline.webp' },
  { src: 'step_23_shot_1.png', out: 'worktree-zalo-ops-calendar-month.webp' },
];

const COVERS = [
  {
    file: 'worktree-blog-zalo-command-center.webp',
    badge: 'WORKTREE X · ZALO OS 01',
    titleLine1: 'Zalo Command Center',
    titleLine2: 'Bidirectional Enterprise Ledger',
    subtitle: 'Natural Wake Words  ·  Native Reminders & Polls  ·  200-Msg Task Mining',
    nodes: [
      { label: 'ZALO CHAT & GROUP', sub: 'Natural Text & @Mention' },
      { label: 'DUAL-ENGINE AI', sub: 'Claude + Antigravity' },
      { label: 'SQLITE WAL LEDGER', sub: 'Tasks + Board + Polls' },
      { label: 'REALTIME SSE SYNC', sub: 'Web & Zalo Instant Mirror' },
    ],
    metricLabel: 'APP SWITCHING FRICTION',
    metricValue: '0 TAB',
  },
  {
    file: 'worktree-blog-reports-schedules-meet.webp',
    badge: 'WORKTREE X · AUTOMATION 02',
    titleLine1: 'Autonomous Briefings',
    titleLine2: 'Word, Excel, PPTX & Meet <15ms',
    subtitle: 'GMT+7 Cron Schedules  ·  Stop-On-Reply Guard  ·  Open Google Meet Pool',
    nodes: [
      { label: '08:30 GMT+7 CRON', sub: 'Morning & Pre-Due Digest' },
      { label: 'ZERO-DEP OFFICE', sub: 'DOCX · XLSX · PPTX 16:9' },
      { label: 'OPEN MEET POOL', sub: 'Pre-Warmed CDP <15ms' },
      { label: 'ZALO FILE & CARD', sub: '1-Tap Download & RSVP' },
    ],
    metricLabel: 'MEET PROVISION LATENCY',
    metricValue: '<15ms',
  },
  {
    file: 'worktree-blog-zalo-governance-crm.webp',
    badge: 'WORKTREE X · GOVERNANCE 03',
    titleLine1: 'Zalo RBAC & Firewall',
    titleLine2: '5-Tier Security & Dual-Sync CRM',
    subtitle: '29 Group Admin Actions  ·  Sandbox Trial Mode  ·  48h Concierge Dossier',
    nodes: [
      { label: 'STRANGER FIREWALL', sub: 'Strict Allowlist & UID Bind' },
      { label: '5-TIER FTS5 RBAC', sub: 'Pre-Retrieval Access Lock' },
      { label: 'SANDBOX /AI TRIAL', sub: 'Zero Internal Data Leak' },
      { label: 'DUAL-SYNC DOSSIER', sub: 'Zalo Contact <-> KH-xx' },
    ],
    metricLabel: 'CROSS-GROUP DATA LEAK',
    metricValue: '0.0%',
  },
  {
    file: 'worktree-blog-daily-zalo-playbook.webp',
    badge: 'WORKTREE X · PLAYBOOK 04',
    titleLine1: '30-100 Staff Playbook',
    titleLine2: 'Full-Day Operations Inside Zalo',
    subtitle: '08:30 Morning Pulse  ·  40h Workload Balance  ·  17:15 Executive Pack',
    nodes: [
      { label: '08:30 BRIEFING', sub: 'Auto Role Tasks & KPIs' },
      { label: '10:00 TASK MINING', sub: 'Group Chat -> Gantt & Meet' },
      { label: '14:30 FTS5 LOOKUP', sub: 'Canonical SOP & Pricing' },
      { label: '17:15 BOARD PACK', sub: 'Team Check-in + Quiet Hours' },
    ],
    metricLabel: 'REPORTING TIME SAVED',
    metricValue: '-72%',
  },
];

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function buildCoverSvg(item) {
  const nodeBoxes = item.nodes
    .map((n, idx) => {
      const x = 72 + idx * 272;
      const y = 456;
      const w = 244;
      const h = 118;
      const arrow =
        idx < 3
          ? `<line x1="${x + w + 4}" y1="${y + h / 2}" x2="${x + w + 24}" y2="${y + h / 2}" stroke="#f59e0b" stroke-width="2" />
             <polygon points="${x + w + 24},${y + h / 2} ${x + w + 17},${y + h / 2 - 5} ${x + w + 17},${y + h / 2 + 5}" fill="#f59e0b" />`
          : '';
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#141417" stroke="${idx === 1 || idx === 2 ? '#f59e0b' : '#27272a'}" stroke-opacity="${idx === 1 || idx === 2 ? '0.65' : '1'}" stroke-width="1.5" />
        <text x="${x + 18}" y="${y + 32}" fill="#f59e0b" font-family="Consolas, 'Courier New', monospace" font-size="12" font-weight="700" letter-spacing="1.5">STAGE 0${idx + 1}</text>
        <text x="${x + 18}" y="${y + 64}" fill="#fafafa" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700">${esc(n.label)}</text>
        <text x="${x + 18}" y="${y + 92}" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13">${esc(n.sub)}</text>
        ${arrow}
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#09090b" />
        <stop offset="55%" stop-color="#111114" />
        <stop offset="100%" stop-color="#18181b" />
      </linearGradient>
      <radialGradient id="glow" cx="82%" cy="18%" r="48%">
        <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
      </radialGradient>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#27272a" stroke-width="0.7" stroke-opacity="0.45" />
      </pattern>
    </defs>

    <rect width="1200" height="675" fill="url(#bg)" />
    <rect width="1200" height="675" fill="url(#grid)" />
    <rect width="1200" height="675" fill="url(#glow)" />

    <rect x="36" y="36" width="1128" height="603" rx="22" fill="none" stroke="#27272a" stroke-width="1.5" />

    <rect x="72" y="78" width="290" height="34" rx="17" fill="#18181b" stroke="#f59e0b" stroke-opacity="0.55" stroke-width="1.2" />
    <circle cx="92" cy="95" r="4" fill="#f59e0b" />
    <text x="106" y="100" fill="#fbbf24" font-family="Consolas, 'Courier New', monospace" font-size="12.5" font-weight="700" letter-spacing="1.6">${esc(item.badge)}</text>

    <text x="1128" y="100" text-anchor="end" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="1.5">NGUYENTRONGHUU.COM · WORKTREE X</text>

    <rect x="884" y="156" width="244" height="156" rx="18" fill="#141417" stroke="#f59e0b" stroke-opacity="0.45" stroke-width="1.5" />
    <text x="908" y="194" fill="#a1a1aa" font-family="Consolas, 'Courier New', monospace" font-size="12" font-weight="700" letter-spacing="1.4">${esc(item.metricLabel)}</text>
    <text x="908" y="264" fill="#fbbf24" font-family="Georgia, 'Times New Roman', serif" font-size="52" font-weight="700">${esc(item.metricValue)}</text>
    <line x1="908" y1="286" x2="1098" y2="286" stroke="#27272a" stroke-width="1" />
    <text x="908" y="302" fill="#71717a" font-family="Consolas, 'Courier New', monospace" font-size="11">PRODUCTION BENCHMARK</text>

    <text x="72" y="206" fill="#fafafa" font-family="Georgia, 'Times New Roman', serif" font-size="56" font-weight="700">${esc(item.titleLine1)}</text>
    <text x="72" y="274" fill="#e4e4e7" font-family="Georgia, 'Times New Roman', serif" font-size="42" font-style="italic">${esc(item.titleLine2)}</text>

    <line x1="72" y1="316" x2="148" y2="316" stroke="#f59e0b" stroke-width="3" />
    <text x="72" y="356" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="17" font-weight="500">${esc(item.subtitle)}</text>

    <text x="72" y="432" fill="#71717a" font-family="Consolas, 'Courier New', monospace" font-size="12" font-weight="700" letter-spacing="2">ZALO &lt;-&gt; WORKTREE X EXECUTION PIPELINE</text>
    <line x1="395" y1="428" x2="1128" y2="428" stroke="#27272a" stroke-width="1" />

    ${nodeBoxes}
  </svg>`;
}

function buildZaloArchitectureDiagramSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="820" viewBox="0 0 1400 820">
    <defs>
      <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#09090b" />
        <stop offset="100%" stop-color="#141418" />
      </linearGradient>
      <pattern id="grid2" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#27272a" stroke-width="0.6" stroke-opacity="0.4" />
      </pattern>
    </defs>
    <rect width="1400" height="820" fill="url(#bg2)" />
    <rect width="1400" height="820" fill="url(#grid2)" />
    <rect x="28" y="28" width="1344" height="764" rx="22" fill="none" stroke="#27272a" stroke-width="1.5" />

    <!-- Header -->
    <rect x="64" y="58" width="350" height="32" rx="16" fill="#18181b" stroke="#f59e0b" stroke-opacity="0.6" stroke-width="1.2" />
    <circle cx="84" cy="74" r="4" fill="#f59e0b" />
    <text x="98" y="79" fill="#fbbf24" font-family="Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1.4">KIẾN TRÚC VẬN HÀNH ZALO 2 CHIỀU · WORKTREE X</text>
    <text x="64" y="136" fill="#fafafa" font-family="'Segoe UI', Arial, sans-serif" font-size="30" font-weight="700">Mọi Tác Vụ Quản Trị Diễn Ra Trên Zalo — Đồng Bộ Tức Thì Về Sổ Cái Trung Tâm</text>
    <text x="64" y="168" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="15">Nhân sự thao tác tự nhiên trong nhóm chat Zalo quen thuộc; AI Song Động Cơ điều phối 31+ công cụ MCP với ma trận phân quyền 5 cấp.</text>

    <!-- Column 1: Zalo Surface -->
    <rect x="64" y="206" width="380" height="480" rx="18" fill="#111827" stroke="#3b82f6" stroke-opacity="0.55" stroke-width="1.5" />
    <text x="92" y="244" fill="#60a5fa" font-family="Consolas, monospace" font-size="13" font-weight="700" letter-spacing="1.3">TẦNG 1 · GIAO DIỆN ZALO HÀNG NGÀY</text>
    <text x="92" y="276" fill="#fafafa" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">Nhóm Dự Án &amp; Chat 1-1 Zalo</text>

    <rect x="90" y="302" width="328" height="68" rx="12" fill="#1e293b" stroke="#334155" stroke-width="1" />
    <text x="108" y="328" fill="#93c5fd" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">1. Giao việc &amp; Báo xong tự nhiên</text>
    <text x="108" y="352" fill="#cbd5e1" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">"đã xong", "/doing MKT-123", gọi tên "trợ lý"</text>

    <rect x="90" y="384" width="328" height="68" rx="12" fill="#1e293b" stroke="#334155" stroke-width="1" />
    <text x="108" y="410" fill="#93c5fd" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">2. Bảng tin, Nhắc hẹn &amp; Bình chọn gốc</text>
    <text x="108" y="434" fill="#cbd5e1" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Nút Tham gia / Từ chối, Ghim ghi chú, Poll @All</text>

    <rect x="90" y="466" width="328" height="68" rx="12" fill="#1e293b" stroke="#334155" stroke-width="1" />
    <text x="108" y="492" fill="#93c5fd" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">3. Nhận File Báo cáo &amp; Link Meet &lt;15ms</text>
    <text x="108" y="516" fill="#cbd5e1" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Thẻ .docx, .xlsx, .pptx gốc &amp; phòng Meet mở</text>

    <rect x="90" y="548" width="328" height="112" rx="12" fill="#172554" stroke="#3b82f6" stroke-opacity="0.5" stroke-width="1" />
    <text x="108" y="576" fill="#fbbf24" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">4. Tường lửa Nhóm &amp; Sandbox /ai trial</text>
    <text x="108" y="600" fill="#dbeafe" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">• Chặn tài khoản lạ chưa liên kết UID</text>
    <text x="108" y="622" fill="#dbeafe" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">• Quản trị 29 quyền nhóm, Phó nhóm, Khóa chat</text>
    <text x="108" y="644" fill="#dbeafe" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">• Phiên tiếp khách ngoài 48h &amp; Danh thiếp 1 chạm</text>

    <!-- Bidirectional Arrows Col 1 <-> Col 2 -->
    <line x1="452" y1="418" x2="508" y2="418" stroke="#f59e0b" stroke-width="2.5" />
    <polygon points="512,418 502,412 502,424" fill="#f59e0b" />
    <line x1="508" y1="462" x2="452" y2="462" stroke="#34d399" stroke-width="2.5" />
    <polygon points="448,462 458,456 458,468" fill="#34d399" />

    <!-- Column 2: Dual-Engine Orchestrator & Security -->
    <rect x="518" y="206" width="364" height="480" rx="18" fill="#16161a" stroke="#f59e0b" stroke-opacity="0.7" stroke-width="1.8" />
    <text x="546" y="244" fill="#fbbf24" font-family="Consolas, monospace" font-size="13" font-weight="700" letter-spacing="1.3">TẦNG 2 · ĐIỀU PHỐI &amp; BẢO MẬT</text>
    <text x="546" y="276" fill="#fafafa" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">AI Song Động Cơ &amp; 31+ MCP Tools</text>

    <rect x="544" y="302" width="312" height="82" rx="12" fill="#1f1f24" stroke="#3f3f46" stroke-width="1" />
    <text x="562" y="330" fill="#fbbf24" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">Claude Code + Google Antigravity</text>
    <text x="562" y="354" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Auto-Failover 24/7 khi chạm trần quota;</text>
    <text x="562" y="372" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">đổi /model tốn 0 token, giữ trọn ngữ cảnh.</text>

    <rect x="544" y="398" width="312" height="82" rx="12" fill="#1f1f24" stroke="#3f3f46" stroke-width="1" />
    <text x="562" y="426" fill="#34d399" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">Ma Trận Phân Quyền 5 Cấp RBAC</text>
    <text x="562" y="450" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Đối chiếu Zalo UID → Vai trò nhân sự;</text>
    <text x="562" y="468" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">chặn Khách sửa Task hoặc xem SOP mật.</text>

    <rect x="544" y="494" width="312" height="82" rx="12" fill="#1f1f24" stroke="#3f3f46" stroke-width="1" />
    <text x="562" y="522" fill="#f59e0b" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">Lịch Chạy Ngầm GMT+7 &amp; Stop-On-Reply</text>
    <text x="562" y="546" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Bản tin 08:30 sáng T2-T6, nhắc hạn 3 tầng;</text>
    <text x="562" y="564" fill="#d4d4d8" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">tự hủy lịch nhắc ngay khi nhân sự phản hồi.</text>

    <rect x="544" y="590" width="312" height="70" rx="12" fill="#1f1f24" stroke="#3f3f46" stroke-width="1" />
    <text x="562" y="618" fill="#e4e4e7" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">Đọc 200 Tin Nhắn → Gợi Ý Chia Việc</text>
    <text x="562" y="642" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Tóm tắt thảo luận nhóm thành checklist chờ duyệt</text>

    <!-- Bidirectional Arrows Col 2 <-> Col 3 -->
    <line x1="890" y1="418" x2="946" y2="418" stroke="#f59e0b" stroke-width="2.5" />
    <polygon points="950,418 940,412 940,424" fill="#f59e0b" />
    <line x1="946" y1="462" x2="890" y2="462" stroke="#34d399" stroke-width="2.5" />
    <polygon points="886,462 896,456 896,468" fill="#34d399" />

    <!-- Column 3: Unified Ledger & Web Workspace -->
    <rect x="956" y="206" width="380" height="480" rx="18" fill="#121816" stroke="#10b981" stroke-opacity="0.55" stroke-width="1.5" />
    <text x="984" y="244" fill="#34d399" font-family="Consolas, monospace" font-size="13" font-weight="700" letter-spacing="1.3">TẦNG 3 · SỔ CÁI SỐNG &amp; WEB WORKSPACE</text>
    <text x="984" y="276" fill="#fafafa" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700">SQLite WAL · SSE · Bộ Não Số 2</text>

    <rect x="982" y="302" width="328" height="68" rx="12" fill="#18221f" stroke="#273631" stroke-width="1" />
    <text x="1000" y="328" fill="#6ee7b7" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">7 Góc Nhìn Quản Trị Thời Gian Thực</text>
    <text x="1000" y="352" fill="#d1fae5" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Tổng quan, Kanban, Tiến độ Gantt, Tải 40h, Lịch</text>

    <rect x="982" y="384" width="328" height="68" rx="12" fill="#18221f" stroke="#273631" stroke-width="1" />
    <text x="1000" y="410" fill="#6ee7b7" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">"Bộ Não Số 2" FTS5 &amp; Dual-Sync KH-xx</text>
    <text x="1000" y="434" fill="#d1fae5" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Bảng giá, SOP chính thức &amp; Hồ sơ khách tự đồng bộ</text>

    <rect x="982" y="466" width="328" height="68" rx="12" fill="#18221f" stroke="#273631" stroke-width="1" />
    <text x="1000" y="492" fill="#6ee7b7" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">Máy Xuất Word · Excel · Slide 16:9</text>
    <text x="1000" y="516" fill="#d1fae5" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">Xem trước chuẩn A4 &amp; bắn thẳng thẻ file sang Zalo</text>

    <rect x="982" y="548" width="328" height="112" rx="12" fill="#0f2922" stroke="#10b981" stroke-opacity="0.5" stroke-width="1" />
    <text x="1000" y="576" fill="#fbbf24" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700">Bể Phòng Họp Google Meet Mở (&lt;15ms)</text>
    <text x="1000" y="600" fill="#d1fae5" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">• Duy trì sẵn 3 phòng Open Access (vào thẳng)</text>
    <text x="1000" y="622" fill="#d1fae5" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">• Mã hóa khóa AES-256-GCM &amp; tự xác thực TOTP</text>
    <text x="1000" y="644" fill="#d1fae5" font-family="'Segoe UI', Arial, sans-serif" font-size="12.5">• Tự gắn Nhắc hẹn Zalo &amp; báo trước giờ họp 15p</text>

    <!-- Bottom KPI Strip -->
    <rect x="64" y="710" width="1272" height="54" rx="12" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="104" y="743" fill="#fbbf24" font-family="Consolas, monospace" font-size="13.5" font-weight="700">31+ MCP TOOLS</text>
    <text x="244" y="743" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13">Điều hành khép kín</text>
    <text x="414" y="743" fill="#34d399" font-family="Consolas, monospace" font-size="13.5" font-weight="700">&lt;15ms GOOGLE MEET</text>
    <text x="588" y="743" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13">Vào thẳng không chờ duyệt</text>
    <text x="790" y="743" fill="#60a5fa" font-family="Consolas, monospace" font-size="13.5" font-weight="700">5 CẤP BẢO MẬT RBAC</text>
    <text x="968" y="743" fill="#a1a1aa" font-family="'Segoe UI', Arial, sans-serif" font-size="13">Cô lập nội bộ &amp; khách</text>
    <text x="1142" y="743" fill="#f59e0b" font-family="Consolas, monospace" font-size="13.5" font-weight="700">24/7 DUAL-ENGINE AI</text>
  </svg>`;
}

await fs.mkdir(OUT_DIR, { recursive: true });

for (const job of SCREENSHOT_JOBS) {
  const srcPath = path.join(SANDBOX_DIR, job.src);
  const outPath = path.join(OUT_DIR, job.out);
  try {
    await fs.access(srcPath);
    await sharp(srcPath).webp({ quality: 86, effort: 6 }).toFile(outPath);
    const st = await fs.stat(outPath);
    console.log(`Converted real screenshot -> ${job.out} (${(st.size / 1024).toFixed(1)} KB)`);
  } catch {
    console.log(`Keeping existing ${job.out} (sandbox source not present)`);
  }
}

for (const cover of COVERS) {
  const outPath = path.join(OUT_DIR, cover.file);
  await sharp(Buffer.from(buildCoverSvg(cover), 'utf8')).webp({ quality: 88, effort: 6 }).toFile(outPath);
  const st = await fs.stat(outPath);
  console.log(`Generated cover -> ${cover.file} (${(st.size / 1024).toFixed(1)} KB)`);
}

const diagPath = path.join(OUT_DIR, 'worktree-zalo-full-loop-diagram.webp');
await sharp(Buffer.from(buildZaloArchitectureDiagramSvg(), 'utf8')).webp({ quality: 88, effort: 6 }).toFile(diagPath);
const diagStat = await fs.stat(diagPath);
console.log(`Generated architecture diagram -> worktree-zalo-full-loop-diagram.webp (${(diagStat.size / 1024).toFixed(1)} KB)`);
