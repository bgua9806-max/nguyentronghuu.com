import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const PUBLISHED_TIMESTAMP = '2026-12-15T16:30:00.000Z';

const projectData = {
  title: 'Worktree X: Hệ điều hành Công việc AI Song Động Cơ, Trợ Lý Zalo 2 Chiều & "Bộ Não Số 2" Doanh Nghiệp',
  slug: 'worktree-x',
  client: 'Worktree X Platform / Multi-Tenant Enterprise AI Workspace',
  year: '2026',
  link: '',
  category: 'AI Workspace / Bidirectional Zalo Bot / MCP & Knowledge Hub',
  cover_image: '/images/worktree-x-cover.jpg',
  tech_stack: [
    'Zero-Framework ES Modules + Node.js v22 SQLite WAL & SSE',
    'Dual-Engine AI (Claude Code + Google Antigravity CLI)',
    'Bidirectional Zalo Bot Engine & Sandboxed Trial Groups',
    '"Bộ Não Số 2" FTS5 Unicode61 & 5-Tier RBAC',
    'Zero-Dep Word/Excel/PPTX 16:9 Generator & A4 Preview',
    'Google Meet Open-Access Pool (<15ms) & 31+ MCP Tools'
  ],
  seo_title: 'Worktree X | Hệ Điều Hành Công Việc AI Song Động Cơ, Trợ Lý Zalo 2 Chiều & Bộ Não Số 2',
  seo_description: 'Khám phá Case Study Worktree X thế hệ mới: Không gian điều hành công việc tốc độ tức thì tích hợp AI Song Động Cơ (Claude + Antigravity), Trợ lý Zalo 2 chiều, Kho tri thức FTS5 phân quyền 5 cấp, tự xuất Word/Excel/PPTX và cấp phòng Google Meet <15ms.',
  status: 'completed',
  created_at: PUBLISHED_TIMESTAMP,
  updated_at: PUBLISHED_TIMESTAMP,
  content: `<p class="lead">Một nghịch lý quen thuộc ở hầu hết doanh nghiệp Việt: đầu tư hàng chục triệu mỗi năm cho phần mềm quản lý dự án ngoại nhập, nhưng chỉ sau 3 tuần mọi giao việc, thúc tiến độ và gửi báo giá lại... trôi hết về nhóm chat <strong>Zalo</strong>. <strong>Worktree X (Thế Hệ Mới)</strong> được thiết kế để xóa bỏ hoàn toàn sự đứt gãy đó — hợp nhất <strong>Không gian điều hành Zero-Framework tốc độ tức thì</strong>, <strong>AI Song Động Cơ (Claude Code + Google Antigravity)</strong>, <strong>Trợ lý Zalo 2 chiều tự nhiên</strong>, <strong>"Bộ Não Số 2" phân quyền 5 cấp</strong> và <strong>Tổ hợp tự xuất báo cáo Word/Excel/PowerPoint + Phòng họp Google Meet &lt; 15ms</strong> trên cùng một sổ cái dữ liệu sống.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-architecture.webp" alt="Sơ đồ kiến trúc hợp nhất 5 trụ cột của Worktree X thế hệ mới" width="1600" height="1000" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 1: Kiến trúc 5 trụ cột hợp nhất của Worktree X — từ lõi Zero-Framework + SQLite WAL/SSE đến AI Song Động Cơ, Zalo 2 chiều, Kho Tri Thức FTS5 và 31+ công cụ MCP.</figcaption>
</figure>

<h3>1. Bối cảnh &amp; 4 "Điểm Đứt Gãy" Của Quản Trị Doanh Nghiệp Truyền Thống</h3>
<p>Khi đội ngũ vận hành mở rộng qua nhiều phòng ban và dự án song song, mô hình ghép nối rời rạc giữa công cụ quản lý dự án + nhóm chat + ổ đĩa lưu trữ luôn gặp 4 nút thắt chí mạng:</p>
<ul>
  <li><strong>Giao việc trên Zalo rồi trôi mất dấu:</strong> Sếp giao việc nhanh trong nhóm chat, nhân viên trả lời "ok anh" nhưng không có mã công việc, không có hạn chót rõ ràng và không ai nhớ để kiểm tra lại vào cuối tuần.</li>
  <li><strong>Bảng giá, hợp đồng &amp; SOP mỗi người giữ một bản:</strong> Tài liệu nằm rải rác trên máy cá nhân; nếu đưa chung vào một chatbot lại đối mặt rủi ro chí mạng là CTV, khách ngoài hay nhóm dùng thử vô tình hỏi ra dữ liệu mật nội bộ.</li>
  <li><strong>Đốt hàng giờ mỗi tuần để gõ lại báo cáo:</strong> Dữ liệu tiến độ nằm trên phần mềm, nhưng mỗi khi cần gửi báo cáo điều hành dạng Word, bảng Excel có lọc KPI hay bộ slide thuyết trình 16:9, quản lý vẫn phải copy-paste thủ công.</li>
  <li><strong>Thao tác lặt vặt làm đứt mạch công việc:</strong> Tạo link Google Meet phải mở tab cài đặt tắt "yêu cầu gõ cửa" để khách vào thẳng; dời lịch họp phải sửa đồng thời trên Task, Lịch dự án và Nhắc hẹn Zalo.</li>
</ul>

<h3>2. Kiến trúc 6 Mũi Nhọn Đột Phá Của Worktree X Thế Hệ Mới</h3>
<p>Thay vì ép nhân sự đổi thói quen sang một giao diện nặng nề, <strong>Worktree X</strong> đặt toàn bộ dữ liệu công việc, tri thức và tự động hóa vào một <strong>Sổ cái hợp nhất</strong> phản hồi theo thời gian thực trên cả Web lẫn Zalo:</p>

<h4>A. Không Gian Làm Việc Zero-Framework Siêu Tốc &amp; 7 Góc Nhìn Đồng Bộ SSE</h4>
<p>Toàn bộ giao diện và lõi máy chủ được viết tinh gọn bằng <strong>ES Modules + CSS thuần</strong> kết hợp <strong>Node.js v22 <code>node:sqlite</code> (WAL mode)</strong> và kênh truyền phát <strong>Realtime SSE</strong> — không gánh nặng runtime framework, mở trang và tìm kiếm tiếng Việt không dấu gần như tức thì:</p>
<ul>
  <li><strong>Đầy đủ góc nhìn điều hành trên 1 nguồn dữ liệu:</strong> Trang chủ tổng quan, Hộp thư cá nhân hỗ trợ <code>@mention</code>, Việc của tôi, Bảng Kanban kéo thả, Danh sách, Bảng dữ liệu, Lịch, Lộ trình Gantt, Tệp đính kèm và Command Palette <code>Ctrl+K</code>.</li>
  <li><strong>Chia sẻ công việc cho khách ngoài không cần tài khoản (<code>/s/&lt;token&gt;</code>):</strong> Xuất liên kết công khai chỉ xem hoặc cho phép khách góp ý nghiệm thu trực tiếp trên từng đầu việc mà vẫn cô lập 100% không gian nội bộ.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-cover.webp" alt="Giao diện Tổng quan không gian làm việc Worktree X song song khung Chat AI tự xuất báo cáo Word" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 2: Bảng Tổng quan không gian làm việc Worktree X song song khung Chat AI (Antigravity · Orchestrator) vừa tự xuất file Word báo cáo tiến độ và đề xuất gửi thẳng vào nhóm Zalo công ty.</figcaption>
</figure>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-kanban-dark.webp" alt="Giao diện Bảng Kanban Dark Mode và Ngăn chi tiết công việc Worktree X" width="1024" height="640" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 3: Giao diện Bảng Kanban (Dark Mode) tích hợp Ngăn chi tiết công việc — quản lý độ ưu tiên, hạn chót, việc con, tệp đính kèm và bình luận @mention trên cùng một màn hình.</figcaption>
</figure>

<h4>B. Điều Phối AI Song Động Cơ (Claude Code + Google Antigravity CLI) &amp; Chuyển Đổi Model 0 Token</h4>
<p>Một điểm khác biệt rất lớn về mặt kỹ thuật của Worktree X là kiến trúc <strong>AI Song Động Cơ (Dual-Engine Orchestration)</strong> kết hợp song song <strong>Claude Code CLI</strong> (Sonnet / Opus / Haiku) và <strong>Google Antigravity CLI</strong> (Gemini / Orchestrator Neon):</p>
<ul>
  <li><strong>Phối hợp thông minh &amp; Auto-Failover 24/7:</strong> Khi động cơ chính chạm trần hạn mức sử dụng theo khung 5 giờ, hệ thống tự động chuyển tải mượt mà sang động cơ dự phòng để trợ lý Web và Zalo không bao giờ "đứng hình" giữa giờ làm việc.</li>
  <li><strong>Chuyển đổi Model 0 Token (<code>/model</code>):</strong> Cho phép đổi mô hình tức thì bằng ngôn ngữ tự nhiên hoặc lệnh <code>/model</code> mà không tốn lượt gọi LLM thừa. Toàn bộ trí nhớ hội thoại và <strong>Sổ cái 7 thực thể</strong> được lưu trên SQLite máy chủ nên khi đổi giữa Claude và Antigravity không hề bị mất ngữ cảnh.</li>
</ul>

<h4>C. Trợ Lý Zalo 2 Chiều Tự Nhiên: Nhắn 4 Chữ Tự Dời Việc, Dời Lịch &amp; Đặt Lại Nhắc Hẹn</h4>
<p>Worktree X tích hợp động cơ <strong>Zalo 2 chiều không phụ thuộc dịch vụ trung gian</strong>, cho phép đội ngũ vận hành trực tiếp ngay trong cửa sổ chat Zalo quen thuộc:</p>
<ul>
  <li><strong>Thao tác ngôn ngữ tự nhiên:</strong> Chỉ cần nhắn <em>"215 -&gt; Done"</em> hay <em>"Đúng rồi dời đi"</em>, trợ lý AI tự động cập nhật trạng thái/tiêu đề Task, đồng bộ Lịch Worktree và gọi thẳng API <strong>dời Nhắc hẹn gốc của Zalo</strong> sang khung giờ mới — đồng thời báo rõ việc gì đã làm và việc gì cần người xác nhận thêm.</li>
  <li><strong>Kỷ luật vận hành tự động:</strong> Gửi <strong>Bản tin điều hành sáng Thứ 2 – Thứ 6</strong>, cảnh báo công việc sắp đến hạn theo <strong>3 tầng thời gian</strong>, hỗ trợ tạo Bình chọn (Poll), Ghi chú và ghim thông báo nhóm Zalo.</li>
  <li><strong>Tường lửa người lạ &amp; Nhóm dùng thử (<code>trial</code>):</strong> Tự động chặn và cảnh báo khi tài khoản Zalo chưa liên kết nhắn tới; chế độ nhóm <code>trial</code> cho phép khách hàng trải nghiệm trợ lý AI trong vùng cát an toàn mà hoàn toàn không thể chạm vào dữ liệu công ty.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-zalo-bidirectional.webp" alt="Trợ lý AI Worktree X trên Zalo tự động dời lịch họp, cập nhật Task và dời Nhắc hẹn Zalo gốc từ câu nhắn tự nhiên" width="1004" height="694" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 4: Thực chiến Zalo 2 chiều — chỉ từ 4 chữ "Đúng rồi dời đi", trợ lý Worktree X đồng thời cập nhật Task RMW-211, thêm Lịch Worktree và tự dời Nhắc hẹn gốc của Zalo sang 15:15.</figcaption>
</figure>

<h4>D. "Bộ Não Số 2" Chỉ Mục FTS5 Tiếng Việt &amp; Ma Trận Phân Quyền 5 Cấp Bảo Mật</h4>
<p>Phân hệ <strong>Kho Tri Thức &amp; Tài Liệu</strong> biến mọi bảng giá (<code>BG</code>), hồ sơ năng lực/Sales Kit (<code>HS</code>), quy trình (<code>SOP</code>), chính sách nhân sự (<code>CS</code>), hồ sơ khách hàng (<code>KH</code>) và quy chuẩn thương hiệu (<code>TH</code>) thành bộ nhớ chuẩn hóa cho toàn tổ chức:</p>
<ul>
  <li><strong>Tự động bóc tách &amp; tìm kiếm FTS5 Unicode61:</strong> Kéo thả tệp <code>.docx</code>, <code>.xlsx</code>, <code>.pdf</code>, <code>.csv</code>, <code>.md</code> để hệ thống tự bóc chữ, phân đoạn và lập chỉ mục tìm kiếm toàn văn tiếng Việt siêu nhanh.</li>
  <li><strong>Phân quyền chặt chẽ 5 cấp bảo mật:</strong> Kiểm soát chính xác từng tài liệu và từng quy chuẩn AI theo 5 tầng (<code>Chỉ Quản trị viên</code>, <code>Theo Phòng ban / Nhóm</code>, <code>Thành viên chỉ định</code>, <code>Nhân viên chính thức</code>, <code>Toàn không gian gồm Khách/CTV</code>), hỗ trợ khóa <em>Bản chính thức</em> và <em>Ghim vào bộ nhớ nền AI</em> đồng nhất trên cả Web lẫn Zalo.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-knowledge-rbac.webp" alt="Kho Tri thức và Tài liệu Bộ Não Số 2 với ma trận phân quyền 5 cấp bảo mật trên Worktree X" width="1024" height="564" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 5: Kho Tri thức &amp; Tài liệu ("Bộ Não Số 2") — thiết lập quy chuẩn AI, phê duyệt Bản chính thức và khóa phạm vi truy cập theo 5 cấp bảo mật trước khi Agent tra cứu.</figcaption>
</figure>

<h4>E. Tổ Hợp Tự Xuất Báo Cáo Word · Excel · PowerPoint 16:9 &amp; Xem Trước Chuẩn A4</h4>
<p>Worktree X tích hợp bộ máy sinh tài liệu văn phòng <strong>thuần code, không phụ thuộc thư viện nặng hay dịch vụ bên thứ ba</strong>:</p>
<ul>
  <li><strong>Excel điều hành (<code>.xlsx</code>):</strong> Tự đóng gói banner thương hiệu gộp ô, dải thẻ KPI, cố định dòng tiêu đề, bật sẵn AutoFilter và tô màu trạng thái ngữ nghĩa (Quá hạn / Đang làm / Hoàn thành).</li>
  <li><strong>Word (<code>.docx</code>) &amp; Slide PowerPoint 16:9 (<code>.pptx</code>):</strong> Sinh báo cáo tổng quan chuẩn bìa A4, bảng biểu căn phải cột số, khối Rủi ro/Đề xuất và bộ slide thuyết trình sẵn sàng họp giao ban.</li>
  <li><strong>Xem trước dạng trang giấy A4 trực tiếp:</strong> Mở xem ngay tệp <code>.docx</code>, <code>.xlsx</code>, <code>.pdf</code> trong khung Chat AI và Kho Tri Thức, hoặc ra lệnh 1 câu để trợ lý gửi thẳng tệp vào nhóm Zalo phòng ban.</li>
</ul>

<h4>F. Cấp Phòng Google Meet "Công Khai" Dưới 15ms &amp; Cầu Nối 31+ Công Cụ MCP</h4>
<p>Để loại bỏ hoàn toàn ma sát khi hẹn họp gấp và sẵn sàng mở rộng vào hệ sinh thái AI Agent của doanh nghiệp:</p>
<ul>
  <li><strong>Bể phòng họp Google Meet khởi tạo sẵn (&lt; 15ms):</strong> Động cơ CDP nội bộ kết hợp kho khóa mã hóa <code>AES-256-GCM</code> và tự đăng nhập <code>TOTP 2FA</code> luôn duy trì sẵn bể 3 phòng Google Meet ở chế độ <em>Công khai (Open Access — vào thẳng không cần gõ cửa chờ duyệt)</em>, giúp cấp link họp tức thì dưới 15 mili-giây.</li>
  <li><strong>Declarative MCP Server (31+ công cụ):</strong> Cung cấp đồng thời điểm cuối <strong>Streamable HTTP MCP</strong> và <strong>Stdio MCP</strong> cho Antigravity, Claude Desktop, Cursor hay các hệ thống điều phối đa tác tử 24/7, tự động áp đúng quyền hạn của người gọi trên từng không gian khách hàng độc lập (Multi-Tenant).</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-mcp-integration.webp" alt="Trang Tích hợp AI và MCP với điểm cuối Streamable HTTP và cấu hình Stdio trên Worktree X" width="1024" height="640" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 6: Phân hệ Tích hợp AI &amp; MCP — đồng bộ thời gian thực đa thiết bị, cung cấp sẵn điểm cuối Streamable HTTP và cấu hình Stdio cho Antigravity, Claude và Cursor.</figcaption>
</figure>

<h3>3. Kết Quả Định Lượng &amp; Giá Trị Chuyển Đổi Vận Hành</h3>
<ul>
  <li><strong>Cấp phòng họp Google Meet vào thẳng dưới 15ms</strong> thay vì mất 2–3 phút thao tác mở trình duyệt và duyệt khách chờ thủ công.</li>
  <li><strong>Giảm hơn 70% thời gian tổng hợp báo cáo &amp; nhắc việc thủ công:</strong> AI tự đọc sổ cái dữ liệu, xuất chuẩn báo cáo Word/Excel/Slide và gửi Bản tin sáng Thứ 2–Thứ 6 cùng cảnh báo trước hạn 3 tầng qua Zalo.</li>
  <li><strong>100% bảo mật phân tầng giữa nội bộ và khách ngoài:</strong> 5 cấp phân quyền Kho Tri Thức kết hợp Tường lửa người lạ và chế độ nhóm dùng thử <code>trial</code> triệt tiêu hoàn toàn rủi ro rò rỉ bảng giá hay SOP mật.</li>
  <li><strong>Vận hành liên tục 24/7 không gián đoạn:</strong> Kiến trúc AI Song Động Cơ (Claude Code + Google Antigravity) tự động gánh tải dự phòng mà vẫn giữ nguyên vẹn 100% trí nhớ hội thoại.</li>
</ul>`
};

const postData = {
  title: 'Bên Trong Kiến Trúc Worktree X Thế Hệ Mới: Hợp Nhất Quản Trị Dự Án, AI Song Động Cơ, Zalo 2 Chiều & "Bộ Não Số 2" FTS5',
  slug: 'worktree-x-he-thong-dieu-hanh-cong-viec-da-doanh-nghiep',
  excerpt: 'Giải mã toàn bộ kiến trúc kỹ thuật của Worktree X thế hệ mới: từ lõi Zero-Framework + SQLite WAL/SSE, điều phối AI Song Động Cơ (Claude + Antigravity), Trợ lý Zalo 2 chiều, Kho tri thức FTS5 phân quyền 5 cấp đến máy sinh Word/Excel/PPTX và bể Google Meet <15ms.',
  category: 'AI Workspace & Architecture',
  cover_image: '/images/worktree-x-blog-cover.jpg',
  status: 'published',
  seo_title: 'Kiến Trúc Worktree X Thế Hệ Mới: AI Song Động Cơ, Zalo 2 Chiều & Bộ Não Số 2 FTS5',
  seo_description: 'Phân tích kiến trúc thực chiến Worktree X: Zero-Framework ES Modules + Node.js v22 SQLite WAL, AI Song Động Cơ Claude + Antigravity, Trợ lý Zalo 2 chiều, Kho tri thức FTS5 phân quyền 5 cấp và cấp Google Meet <15ms.',
  tags: ['Worktree X', 'AI Workspace', 'Dual-Engine AI', 'Zalo Bot', 'MCP', 'SQLite FTS5', 'Enterprise SaaS'],
  created_at: PUBLISHED_TIMESTAMP,
  updated_at: PUBLISHED_TIMESTAMP,
  content: `<h2>Vì sao phần lớn công cụ quản lý dự án thất bại tại doanh nghiệp Việt?</h2>
<p>Nếu quan sát cách một doanh nghiệp 15–100 nhân sự tại Việt Nam vận hành mỗi ngày, bạn sẽ thấy một thực tế rất rõ: <strong>mọi quyết định nhanh đều diễn ra trên Zalo</strong>, còn phần mềm quản lý dự án (Jira, ClickUp, Asana...) lại biến thành nơi "nhập liệu đối phó" vào chiều thứ Sáu. Càng ép nhân sự mở thêm nhiều tab ứng dụng, dữ liệu càng dễ đứt gãy.</p>
<p>Khi tái thiết kế <strong>Worktree X (Thế Hệ Mới)</strong>, chúng tôi đi theo hướng ngược lại: <strong>không bắt con người phục vụ phần mềm — mà biến cả Web Workspace lẫn nhóm chat Zalo thành hai mặt của cùng một Sổ cái dữ liệu sống</strong>, có AI Song Động Cơ trực chiến 24/7 và "Bộ Não Số 2" phân quyền chặt chẽ đứng sau.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-architecture.webp" alt="Sơ đồ kiến trúc hợp nhất 5 trụ cột của Worktree X thế hệ mới" width="1600" height="1000" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Toàn cảnh kiến trúc 5 trụ cột của Worktree X: Zero-Framework Core, AI Song Động Cơ, Zalo 2 chiều &amp; Meet &lt;15ms, Bộ Não Số 2 FTS5 và 31+ công cụ MCP.</figcaption>
</figure>

<h2>1. So sánh 3 mô hình vận hành công việc trong doanh nghiệp</h2>
<p>Trước khi đi sâu vào từng phân hệ kỹ thuật, bảng dưới đây tóm lược sự khác biệt căn bản giữa cách làm truyền thống và kiến trúc sổ cái hợp nhất của Worktree X:</p>

<table style="width: 100%; border-collapse: collapse; margin: 1.5rem 0;">
  <thead>
    <tr style="border-bottom: 2px solid #e4e4e7; text-align: left;">
      <th style="padding: 10px 12px;">Khía cạnh vận hành</th>
      <th style="padding: 10px 12px;">PM SaaS truyền thống</th>
      <th style="padding: 10px 12px;">Giao việc nhóm Zalo thuần</th>
      <th style="padding: 10px 12px; color: #4338ca;">Worktree X Thế Hệ Mới</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Tốc độ tiếp nhận việc</td>
      <td style="padding: 10px 12px;">Phải mở web, chọn dự án, điền nhiều trường.</td>
      <td style="padding: 10px 12px;">Nhắn nhanh nhưng trôi tin, không có trạng thái.</td>
      <td style="padding: 10px 12px;"><strong>Nhắn tự nhiên trên Zalo</strong> → tự tạo/dời Task, Lịch &amp; Nhắc hẹn gốc.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Tri thức &amp; Bảo mật</td>
      <td style="padding: 10px 12px;">Tệp đính kèm rời rạc, khó tìm theo nội dung.</td>
      <td style="padding: 10px 12px;">Hết hạn tải file, dễ gửi nhầm bảng giá nội bộ.</td>
      <td style="padding: 10px 12px;"><strong>"Bộ Não Số 2" FTS5</strong> tìm toàn văn tiếng Việt + <strong>Phân quyền 5 cấp</strong>.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Báo cáo điều hành</td>
      <td style="padding: 10px 12px;">Xuất CSV thô, phải ngồi dựng lại Word/Slide.</td>
      <td style="padding: 10px 12px;">Tự gõ tay tổng kết mỗi cuối ngày/cuối tuần.</td>
      <td style="padding: 10px 12px;"><strong>1 câu lệnh tự xuất .docx / .xlsx / .pptx 16:9</strong> &amp; xem trang A4 trực tiếp.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Độ bền AI 24/7</td>
      <td style="padding: 10px 12px;">Phụ thuộc 1 nhà cung cấp, hết quota là dừng.</td>
      <td style="padding: 10px 12px;">Không có AI hoặc bot thiếu ngữ cảnh dự án.</td>
      <td style="padding: 10px 12px;"><strong>AI Song Động Cơ (Claude + Antigravity)</strong> tự gánh tải, 0 mất trí nhớ.</td>
    </tr>
  </tbody>
</table>

<h2>2. Lõi Zero-Framework + Node.js v22 <code>node:sqlite</code> (WAL) &amp; Realtime SSE</h2>
<p>Thay vì chồng nhiều tầng ORM và framework frontend nặng nề khiến thao tác chuyển dự án bị khựng, Worktree X chọn kiến trúc tinh gọn tối đa: <strong>ES Modules + CSS thuần</strong> ở phía trình duyệt, kết hợp trực tiếp <strong><code>node:sqlite</code> tích hợp sẵn trong Node.js v22 (chế độ WAL)</strong> và luồng sự kiện <strong>Server-Sent Events (SSE)</strong>.</p>
<p>Kết quả là toàn bộ 7 góc nhìn quản trị (Tổng quan, Bảng Kanban, Danh sách, Bảng dữ liệu, Lịch, Lộ trình Gantt, Tệp đính kèm), Hộp thư <code>@mention</code> tìm kiếm không dấu, Command Palette <code>Ctrl+K</code> và trang chia sẻ công việc cho khách ngoài <code>/s/&lt;token&gt;</code> đều phản hồi ở mức mili-giây.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-cover.webp" alt="Tổng quan không gian làm việc Worktree X tích hợp khung Chat AI tự xuất file báo cáo Word" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Giao diện Tổng quan Worktree X kết hợp khung Chat AI song song: tổng hợp 73 đầu việc, phát hiện rủi ro và xuất sẵn tệp báo cáo Word chuẩn điều hành.</figcaption>
</figure>

<h2>3. Kiến Trúc AI Song Động Cơ &amp; Chuyển Đổi Model 0 Token</h2>
<p>Trong môi trường doanh nghiệp chạy liên tục, phụ thuộc vào một động cơ LLM duy nhất luôn là điểm yếu (dễ chạm trần giới hạn 5 giờ hoặc nghẽn cục bộ). Worktree X giải bài toán này bằng lớp điều phối <strong>Dual-Engine AI</strong>:</p>
<ul>
  <li><strong>Chạy song song Claude Code CLI &amp; Google Antigravity CLI:</strong> Tự động định tuyến tác vụ nhẹ/nhanh hoặc bật <strong>Auto-Failover</strong> khi động cơ chính chạm hạn mức.</li>
  <li><strong>Bộ chuyển đổi <code>/model</code> không tốn Token:</strong> Người dùng có thể đổi nhanh giữa các mô hình Claude và Antigravity ngay trên Web hoặc Zalo mà không phải gọi API suy luận.</li>
  <li><strong>Trí nhớ nằm ở Database, không nằm ở phiên chat:</strong> 100% lịch sử hội thoại và <strong>Sổ cái 7 thực thể</strong> (Dự án, Công việc, Thành viên, Lịch, Tri thức, Tệp xuất, Phòng nhóm Zalo) được lưu bền vững trong SQLite, giúp việc hoán đổi động cơ AI diễn ra liền mạch tuyệt đối.</li>
</ul>

<h2>4. Trợ Lý Zalo 2 Chiều &amp; Bể Phòng Họp Google Meet Công Khai (&lt; 15ms)</h2>
<p>Thay vì chỉ bắn thông báo một chiều, động cơ Zalo của Worktree X xử lý trọn vẹn ngữ cảnh hội thoại 1-1 lẫn nhóm dự án. Khi lãnh đạo nhắn ngắn gọn <em>"Đúng rồi dời đi"</em> hoặc <em>"215 -&gt; Done"</em>, hệ thống tự ánh xạ sang đúng mã công việc, cập nhật Lịch dự án và gọi thẳng lệnh cập nhật <strong>Nhắc hẹn gốc của Zalo</strong> để tránh làm phiền sai giờ.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-zalo-bidirectional.webp" alt="Trợ lý AI Worktree X xử lý lệnh dời lịch tự nhiên trên Zalo và đồng bộ nhắc hẹn gốc" width="1004" height="694" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Một câu trả lời 4 chữ trên Zalo tự động kích hoạt đồng bộ 3 lớp: cập nhật Task, ghi Lịch Worktree và dời Nhắc hẹn gốc của Zalo.</figcaption>
</figure>

<p>Song song đó, để mỗi khi hẹn họp khách hàng hay nội bộ không còn cảnh <em>"cho em xin duyệt vào phòng Meet"</em>, Worktree X xây dựng một <strong>bể 3 phòng Google Meet khởi tạo sẵn</strong> qua giao thức CDP kết hợp kho khóa mã hóa <code>AES-256-GCM</code> và xác thực <code>TOTP 2FA</code> tự động. Phòng luôn được bật sẵn quyền <strong>Công khai (Open Access)</strong>, nên khi cần họp hệ thống cấp ngay đường dẫn trong <strong>dưới 15ms</strong> rồi âm thầm nạp lại phòng mới ở nền.</p>

<h2>5. "Bộ Não Số 2" FTS5 Phân Quyền 5 Cấp &amp; Bộ Sinh Tài Liệu Zero-Dependency</h2>
<p>Doanh nghiệp thường ngần ngại đưa bảng giá gốc, hợp đồng mẫu hay SOP vận hành cho AI vì sợ lộ thông tin chéo phòng ban. Worktree X thiết kế <strong>Kho Tri Thức ("Bộ Não Số 2")</strong> với chỉ mục <strong>SQLite FTS5 Unicode61</strong> chuyên trị tiếng Việt, đi kèm <strong>5 tầng phân quyền cứng</strong> áp dụng xuyên suốt từ giao diện Web, Chat AI, Zalo cho tới MCP:</p>
<ol>
  <li><strong>Chỉ Quản trị viên:</strong> Dữ liệu nhạy cảm chỉ Owner/Admin mới nhìn thấy và ra lệnh AI tra cứu.</li>
  <li><strong>Theo Phòng ban / Nhóm:</strong> Cô lập tri thức chuyên môn giữa Kinh doanh, Marketing, Kỹ thuật, Nhân sự.</li>
  <li><strong>Thành viên chỉ định:</strong> Mở khóa chính xác cho từng nhân sự được gắn tên.</li>
  <li><strong>Nhân viên chính thức:</strong> Toàn bộ đội ngũ nội bộ dùng được nhưng ẩn tuyệt đối với tài khoản Khách/CTV.</li>
  <li><strong>Toàn không gian (Gồm Khách/CTV):</strong> Hồ sơ năng lực, tài liệu giới thiệu chung được phép chia sẻ rộng rãi.</li>
</ol>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-knowledge-rbac.webp" alt="Thiết lập quy chuẩn vào Bộ Não Số 2 với 5 cấp phân quyền bảo mật trên Worktree X" width="1024" height="564" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Cấu hình phân quyền 5 cấp và ghim Bản chính thức vào bộ nhớ nền AI trên phân hệ Kho Tri Thức Worktree X.</figcaption>
</figure>

<p>Đặc biệt, kết hợp cùng <strong>Zero-Dep Executive Document Suite</strong>, trợ lý có thể lấy dữ liệu trực tiếp từ Sổ cái công việc và Bộ Não Số 2 để tự đóng gói tệp <strong>Excel <code>.xlsx</code></strong> (dải KPI, cố định tiêu đề, AutoFilter), <strong>Word <code>.docx</code></strong> (bìa A4, bảng biểu chuẩn), <strong>PowerPoint <code>.pptx</code> 16:9</strong> và cho xem trước dạng trang giấy A4 ngay trong ứng dụng trước khi đẩy thẳng vào nhóm Zalo.</p>

<h2>6. Sẵn Sàng Mở Rộng Với 31+ Công Cụ MCP Chuẩn Streamable HTTP &amp; Stdio</h2>
<p>Cuối cùng, Worktree X không phải một "ốc đảo dữ liệu" đóng kín. Hệ thống mở sẵn <strong>Declarative MCP Server với 31+ công cụ chuẩn hóa</strong> hỗ trợ cả <strong>Streamable HTTP</strong> lẫn <strong>Stdio</strong>. Nhờ vậy, các trợ lý lập trình hay dàn AI Agent đa tác tử như Antigravity, Claude Desktop, Cursor hoặc MausBot đều có thể kết nối trực tiếp để đọc tiến độ, tạo việc, tra cứu Bộ Não Số 2 và gửi báo cáo Zalo theo đúng quyền hạn từng không gian doanh nghiệp (Multi-Tenant).</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/worktree-x-mcp-integration.webp" alt="Cấu hình điểm cuối Streamable HTTP MCP và Stdio trên Worktree X" width="1024" height="640" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Cổng Tích hợp AI &amp; MCP trên Worktree X: kết nối trực tiếp vào Antigravity, Claude và Cursor với đồng bộ thời gian thực đa thiết bị.</figcaption>
</figure>

<div style="margin-top: 2.5rem; padding: 1.5rem; background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%); border-radius: 16px; border: 1px solid #e2e8f0; text-align: center;">
  <h3 style="margin-top: 0; color: #0f172a;">Muốn triển khai Worktree X &amp; Trợ lý Zalo AI riêng cho doanh nghiệp?</h3>
  <p style="color: #475569; margin-bottom: 1.25rem;">Liên hệ để được tư vấn kiến trúc Multi-Tenant, thiết lập Bộ Não Số 2 phân quyền 5 cấp và tự động hóa điều hành công việc trực tiếp trên Zalo.</p>
  <a href="/contact" style="display: inline-block; background: #0f172a; color: #ffffff; padding: 0.75rem 1.75rem; border-radius: 9999px; font-weight: 600; text-decoration: none;">
    Đặt lịch tư vấn triển khai →
  </a>
</div>`
};

async function sync() {
  console.log('Syncing Worktree X (Next-Gen) to Supabase...');

  // 1. Project
  const { data: existingProj } = await supabase
    .from('projects')
    .select('id')
    .eq('slug', projectData.slug)
    .maybeSingle();

  if (existingProj) {
    const { error } = await supabase
      .from('projects')
      .update(projectData)
      .eq('id', existingProj.id);
    if (error) {
      console.error('Error updating project:', error);
      process.exit(1);
    }
    console.log('✓ Updated Worktree X Project (id:', existingProj.id, ')');
  } else {
    const { error } = await supabase
      .from('projects')
      .insert([projectData]);
    if (error) {
      console.error('Error inserting project:', error);
      process.exit(1);
    }
    console.log('✓ Inserted Worktree X Project!');
  }

  // 2. Post
  const { data: existingPost } = await supabase
    .from('posts')
    .select('id')
    .eq('slug', postData.slug)
    .maybeSingle();

  if (existingPost) {
    const { error } = await supabase
      .from('posts')
      .update(postData)
      .eq('id', existingPost.id);
    if (error) {
      console.error('Error updating post:', error);
      process.exit(1);
    }
    console.log('✓ Updated Worktree X Blog Post (id:', existingPost.id, ')');
  } else {
    const { error } = await supabase
      .from('posts')
      .insert([postData]);
    if (error) {
      console.error('Error inserting post:', error);
      process.exit(1);
    }
    console.log('✓ Inserted Worktree X Blog Post!');
  }
}

sync();
