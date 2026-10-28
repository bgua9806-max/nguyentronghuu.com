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

const projectData = {
  title: 'AgentHub: Không gian Làm việc AI Đa Tác Tử, Kho Tri Thức RAG & Chat Nội Bộ Doanh Nghiệp',
  slug: 'agent-hub',
  client: 'AgentHub AI Workspace / Enterprise Internal Platform',
  year: '2026',
  link: 'https://agenthub.nguyentronghuu.com',
  category: 'AI Workspace / Multi-Agent System / Enterprise RAG',
  cover_image: '/images/agenthub-cover.png',
  tech_stack: [
    'Node.js Daemon & SSE Streaming',
    'Multi-Bridge ChatGPT Web & Claude Pro/Max',
    'In-Memory Vietnamese RAG Index (.pdf/.docx/.xlsx)',
    'Multi-Agent Internal Team Chat (@mention)',
    'HMAC-SHA256 2-Way Webhook & Approval Flow',
    'Live Split-Screen Document Reader & Exporter'
  ],
  seo_title: 'AgentHub | Không Gian Làm Việc AI Đa Tác Tử, Kho Tri Thức RAG & Chat Nội Bộ Doanh Nghiệp',
  seo_description: 'Khám phá AgentHub: Nền tảng AI Workspace hợp nhất đội ngũ 6+ trợ lý AI chuyên biệt, Kho tri thức RAG phân quyền phòng ban, Chat nội bộ đa tác tử và Webhook phê duyệt 2 chiều bảo mật HMAC-SHA256.',
  status: 'completed',
  content: `<p class="lead"><strong>AgentHub</strong> là nền tảng Không gian làm việc AI đa tác tử (Multi-Agent AI Workspace) thế hệ mới dành cho doanh nghiệp, hợp nhất <strong>Hệ thống Trợ lý AI chuyên biệt theo phòng ban</strong>, <strong>Kho tri thức nội bộ RAG</strong>, <strong>Trình tạo & đọc tài liệu Word/Excel trực tiếp</strong> cùng <strong>Chat nội bộ nhóm tích hợp quy trình phê duyệt 2 chiều (Human-in-the-Loop)</strong> trên một giao diện duy nhất.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-workspace.png" alt="Giao diện Không gian làm việc AgentHub kết hợp Chat nội bộ" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.12);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 1: Không gian làm việc AgentHub (Dark Mode) hiển thị danh mục Dự án - Agent chuyên biệt, Bộ nhớ dự án và khung Chat nội bộ hoạt động song song.</figcaption>
</figure>

<h3>1. Bối cảnh & Thách thức: Khi doanh nghiệp ứng dụng AI một cách rời rạc</h3>
<p>Hầu hết các doanh nghiệp hiện nay đều nhận thấy sức mạnh của ChatGPT và Claude, nhưng khi đưa vào vận hành thực tế cho đội ngũ từ 10–100 nhân sự lại vấp phải 4 rào cản lớn:</p>
<ul>
  <li><strong>AI "mù" ngữ cảnh nội bộ:</strong> Nhân viên phải tự copy-paste từng đoạn quy trình, bảng giá, sổ tay nhân sự vào khung chat cá nhân, dẫn đến câu trả lời thiếu chuẩn xác hoặc lộ dữ liệu nhạy cảm.</li>
  <li><strong>Làm việc đơn lẻ, thiếu tính cộng tác:</strong> Hội thoại AI nằm rải rác trên tài khoản riêng của từng người; đội nhóm không thể cùng thảo luận và gọi nhiều trợ lý AI chuyên môn vào chung một phòng làm việc.</li>
  <li><strong>Chi phí thuê bao đắt đỏ & giới hạn lượt dùng:</strong> Mua tài khoản Pro/Team riêng lẻ cho toàn bộ nhân sự tốn kém hàng ngàn USD mỗi tháng, trong khi nhu cầu sử dụng thực tế phân bổ không đồng đều.</li>
  <li><strong>Thiếu cơ chế kiểm soát & phê duyệt (Governance):</strong> Các AI Agent tự động hóa qua Webhook tiềm ẩn rủi ro nếu tự ý gửi báo giá hoặc chạy lệnh kỹ thuật mà không có bước phê duyệt của cấp quản lý.</li>
</ul>

<h3>2. Kiến trúc Giải pháp Đột phá của AgentHub</h3>
<p>AgentHub được thiết kế từ gốc để biến AI từ một công cụ hỏi đáp cá nhân thành <strong>hạ tầng điều hành tri thức và tác vụ tập trung cho toàn doanh nghiệp</strong>:</p>

<h4>A. Thư viện 6+ Trợ lý AI Chuyên biệt & Bộ nhớ Dự án Xuyên suốt</h4>
<p>Hệ thống trang bị sẵn đội ngũ AI Agent đóng vai trò như các chuyên viên thực thụ trong từng bộ phận: <strong>Trợ lý Tổng hợp (@general)</strong>, <strong>Trợ lý Nhân sự (@hr)</strong>, <strong>Trợ lý Kinh doanh (@sales)</strong>, <strong>Trợ lý Nội dung (@writing)</strong>, <strong>Trợ lý Kế toán (@finance)</strong> và <strong>Trợ lý Kỹ thuật (@tech)</strong>. Mỗi không gian dự án sở hữu Hướng dẫn riêng (System Instructions), Tài liệu tham chiếu và Bộ nhớ tự động ghi nhận quy tắc qua từng cuộc hội thoại.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-team-chat.png" alt="Chat nội bộ đa tác tử trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.12);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 2: Màn hình Chat nội bộ cho phép tạo nhóm làm việc, mời tối đa 5 AI Agent vào phòng và triệu hồi tức thì bằng cú pháp @mention.</figcaption>
</figure>

<h4>B. Chat Nội Bộ Đa Tác Tử & Luồng Phê Duyệt Webhook 2 Chiều (HMAC-SHA256)</h4>
<p>Điểm khác biệt cốt lõi của AgentHub là khả năng kết hợp <strong>Chat nội bộ doanh nghiệp</strong> và <strong>Điều phối Multi-Agent</strong>:</p>
<ul>
  <li>Mỗi phòng chat nội bộ có thể mời tối đa <strong>5 AI Agent chuyên biệt</strong> cùng tham gia với các thành viên trong nhóm.</li>
  <li>Khi cần xử lý tác vụ quan trọng (như gửi báo giá, phê duyệt ngân sách, chạy kịch bản kỹ thuật), Agent gửi sự kiện <code>team.agent.approval_request</code> tạo <strong>Thẻ Yêu Cầu Phê Duyệt</strong> trực tiếp trong nhóm chat.</li>
  <li>Khi Quản lý bấm <strong>Duyệt</strong> hoặc <strong>Chỉnh sửa & Duyệt</strong>, AgentHub phát callback <code>team.approval_decision</code> được ký số kép bằng chuẩn <code>HMAC-SHA256</code> (trên cả HTTP Header <code>X-AgentHub-Signature-256</code> và trường <code>sig</code> ở đầu payload JSON) để kích hoạt bot thực thi an toàn và trả báo cáo hoàn tất ngay dưới thẻ duyệt.</li>
</ul>

<h4>C. Kho Tri Thức RAG Tiếng Việt Phân Quyền Theo Phòng Ban</h4>
<p>AgentHub tích hợp bộ máy trích xuất và lập chỉ mục đảo (In-Memory Inverted Index) hỗ trợ đọc trực tiếp các định dạng <code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.csv</code>, <code>.md</code> và <code>.txt</code>. Thuật toán tìm kiếm tối ưu riêng cho tiếng Việt (hỗ trợ khớp từ khóa có dấu và bỏ dấu), đồng thời phân quyền chặt chẽ theo từng kho dữ liệu: <em>Toàn công ty, Phòng Ban Giám Đốc, Phòng Kế toán, Phòng Nhân sự, Phòng Marketing</em>.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-knowledge.png" alt="Kho tri thức RAG phân quyền theo phòng ban trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 3: Kho tri thức RAG tổ chức theo từng phòng ban, tự động lập chỉ mục tài liệu PDF, Word, Excel và kiểm soát quyền truy cập.</figcaption>
</figure>

<h4>D. Xuất & Xem Trước Tài Liệu Word / Excel Trực Tiếp (Split-Screen Document Reader)</h4>
<p>Không dừng lại ở văn bản chat, nhân sự có thể yêu cầu AI lập báo cáo và xuất trực tiếp ra tệp <strong>Word (.docx)</strong>, <strong>Excel (.xlsx)</strong>, <strong>CSV</strong> hoặc <strong>Markdown</strong> thông qua lệnh <code>/word</code>, <code>/excel</code>, <code>/csv</code>. Trình đọc tài liệu chia đôi màn hình (Split-Screen Reader) cho phép xem trước định dạng trang in, phóng to/thu nhỏ và tải xuống ngay lập tức.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-reader.png" alt="Trình đọc và xuất báo cáo DOCX trực tiếp trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 4: Chế độ Split-Screen vừa phân tích dữ liệu bảng biểu trong khung chat, vừa khởi tạo và hiển thị bản xem trước tệp Báo cáo tiến độ dự án (.docx).</figcaption>
</figure>

<h4>E. Hạ tầng Pool Bridge Đa Tài Khoản (ChatGPT Web & Claude Pro/Max) + Tạo Ảnh CDP</h4>
<p>Trung tâm <strong>Kết nối AI</strong> của AgentHub cho phép doanh nghiệp ghép nối nhiều tài khoản ChatGPT và Claude Pro/Max thành một cụm (Bridge Pool) có khả năng cân bằng tải (chọn phiên rảnh nhất) và tự động chuyển đổi dự phòng (Failover) khi gặp giới hạn <code>429/503</code>. Ngoài ra, hệ thống điều khiển phiên trình duyệt qua giao thức CDP để tạo và trích xuất hình ảnh PNG trực tiếp từ ChatGPT Web mà không phát sinh chi phí API bên thứ ba.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-connections.png" alt="Trung tâm Kết nối AI, Webhook và MCP trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 5: Trung tâm quản trị Kết nối AI — Quản lý tập trung tài khoản ChatGPT, Claude Pro/Max, hệ thống 8 Bot Webhook và các công cụ MCP.</figcaption>
</figure>

<h3>3. Kết quả & Giá trị mang lại cho Doanh nghiệp</h3>
<ul>
  <li><strong>Tiết kiệm 70–85% chi phí bản quyền AI:</strong> Tận dụng tối đa công suất của cụm tài khoản ChatGPT/Claude dùng chung qua cơ chế Pool Bridge và điều phối luồng SSE tốc độ cao.</li>
  <li><strong>Chuẩn hóa tri thức & bảo mật nội bộ:</strong> Nhân viên tra cứu quy định, mẫu biểu, báo giá chính xác 100% từ Kho tri thức RAG theo đúng phân quyền phòng ban.</li>
  <li><strong>Rút ngắn 60% thời gian lập báo cáo & văn bản:</strong> Chuyển hóa ngay kết quả phân tích của AI thành file Word/Excel hoàn chỉnh chỉ với một câu lệnh.</li>
  <li><strong>Kiểm soát an toàn tuyệt đối:</strong> Mọi tác vụ tự động hóa liên phòng ban đều đi qua quy trình phê duyệt 2 chiều có chữ ký mật mã xác thực và lưu vết kiểm toán đầy đủ.</li>
</ul>`
};

const postData = {
  title: 'AgentHub: Kiến tạo Không gian Làm việc AI Đa Tác Tử, Kho Tri Thức RAG & Phê Duyệt Tự Động Cho Doanh Nghiệp',
  slug: 'agent-hub-khong-gian-lam-viec-ai-da-tac-tu-cho-doanh-nghiep',
  excerpt: 'Khám phá kiến trúc bên dưới AgentHub — nền tảng AI Workspace hợp nhất ChatGPT & Claude Pro/Max, Kho tri thức RAG tiếng Việt, Chat nội bộ đa Agent và quy trình phê duyệt Webhook 2 chiều chuẩn doanh nghiệp.',
  category: 'AI Agent & SaaS',
  cover_image: '/images/agenthub-cover.png',
  status: 'published',
  seo_title: 'AgentHub: Không Gian Làm Việc AI Đa Tác Tử, Kho Tri Thức RAG & Chat Nội Bộ Doanh Nghiệp',
  seo_description: 'Bài toán triển khai AI cho đội ngũ doanh nghiệp được giải quyết thế nào với AgentHub? Từ Pool Bridge đa tài khoản, RAG tiếng Việt đến Chat nội bộ và phê duyệt Human-in-the-Loop.',
  tags: ['AgentHub', 'AI Agent', 'Multi-Agent System', 'Enterprise RAG', 'ChatGPT Web Bridge', 'Claude AI', 'Workflow Automation'],
  content: `<h2>Bài toán thực tế: Tại sao nhân sự có ChatGPT nhưng hiệu suất toàn công ty vẫn dậm chân tại chỗ?</h2>
<p>Trong 2 năm qua, hầu hết các doanh nghiệp đều khuyến khích nhân viên sử dụng AI. Thế nhưng khi quan sát cách vận hành thực tế tại nhiều đội ngũ, chúng tôi nhận thấy một nghịch lý rõ rệt: <strong>cá nhân có thể nhanh hơn một chút, nhưng quy trình chung của công ty vẫn bị đứt gãy</strong>.</p>
<p>Nguyên nhân đến từ 4 điểm nghẽn cố hữu:</p>
<ul>
  <li><strong>Tài liệu nội bộ nằm ngoài tầm với của AI:</strong> Sổ tay nhân sự, quy trình vận hành, mẫu báo giá nằm rải rác trên máy tính cá nhân hoặc thư mục rời rạc. Mỗi lần hỏi AI, nhân viên lại phải tải file lên thủ công hoặc nhận về những câu trả lời chung chung, sai lệch chính sách công ty.</li>
  <li><strong>Không thể làm việc nhóm cùng AI:</strong> Một cuộc thảo luận trên nhóm chat nội bộ và một cuộc hội thoại với AI nằm ở hai thế giới tách biệt. Khi nhóm cần AI phân tích số liệu hay soạn kế hoạch, một người phải làm "cầu nối" copy-paste qua lại.</li>
  <li><strong>Rủi ro khi để Bot tự hành động:</strong> Các doanh nghiệp muốn AI thực thi tác vụ thật (như gửi báo giá, cập nhật CRM, chạy lệnh kỹ thuật) nhưng lại lo ngại AI tự ý hành động khi chưa có người kiểm duyệt.</li>
  <li><strong>Chi phí thuê bao nhân theo đầu người:</strong> Việc mua tài khoản ChatGPT Plus/Pro hay Claude Max cho từng nhân viên tạo ra gánh nặng ngân sách lớn, trong khi phần lớn thời gian công suất tài khoản bị bỏ trống.</li>
</ul>
<p>Để giải quyết triệt để những bài toán đó, chúng tôi đã xây dựng <strong>AgentHub</strong> — một không gian làm việc AI hợp nhất (Unified AI Workspace) được thiết kế chuyên biệt cho môi trường doanh nghiệp.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-workspace.png" alt="Không gian làm việc AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.12);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Giao diện chính của AgentHub: Kết hợp danh mục Dự án - Agent chuyên biệt, Bộ nhớ dự án và khung Chat nội bộ ngay trên một màn hình.</figcaption>
</figure>

<hr style="margin: 2rem 0; border: none; border-top: 1px solid #e4e4e7;" />

<h2>1. Đội ngũ 6+ Trợ lý AI Chuyên biệt & Bộ nhớ Dự án Xuyên suốt</h2>
<p>Thay vì giao cho nhân viên một khung chat trống rỗng và bắt họ tự nghĩ câu lệnh (prompt), AgentHub định hình sẵn các <strong>Trợ lý AI theo đúng chức năng phòng ban</strong>:</p>
<table style="width: 100%; border-collapse: collapse; margin: 1.5rem 0;">
  <thead>
    <tr style="border-bottom: 2px solid #e2e8f0; text-align: left;">
      <th style="padding: 10px 12px;">Định danh Agent</th>
      <th style="padding: 10px 12px; color: #6b58d7;">Vai trò chuyên môn</th>
      <th style="padding: 10px 12px;">Nhiệm vụ & Quy tắc vận hành</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 600;"><code>@general</code></td>
      <td style="padding: 10px 12px;">Trợ lý tổng hợp</td>
      <td style="padding: 10px 12px;">Lập kế hoạch, tóm tắt tài liệu, điều phối và giải quyết công việc hằng ngày có dẫn nguồn rõ ràng.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 600;"><code>@hr</code></td>
      <td style="padding: 10px 12px;">Trợ lý nhân sự</td>
      <td style="padding: 10px 12px;">Tra cứu quy định, sổ tay nhân viên, chuẩn bị hồ sơ tuyển dụng dựa trên tài liệu được cấp quyền.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 600;"><code>@sales</code></td>
      <td style="padding: 10px 12px;">Trợ lý kinh doanh</td>
      <td style="padding: 10px 12px;">Soạn báo giá, kịch bản chăm sóc khách hàng và tạo thẻ yêu cầu phê duyệt trước khi thực thi.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 600;"><code>@writing</code></td>
      <td style="padding: 10px 12px;">Trợ lý nội dung</td>
      <td style="padding: 10px 12px;">Phát triển ý tưởng chiến dịch, viết bài truyền thông và biên tập theo đúng giọng thương hiệu.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 600;"><code>@finance</code></td>
      <td style="padding: 10px 12px;">Trợ lý kế toán</td>
      <td style="padding: 10px 12px;">Tổng hợp số liệu, đối chiếu bảng biểu và chỉ ra các dữ liệu còn thiếu cần kế toán viên kiểm tra.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 600;"><code>@tech</code></td>
      <td style="padding: 10px 12px;">Trợ lý kỹ thuật</td>
      <td style="padding: 10px 12px;">Tra cứu tài liệu kỹ thuật, điều phối lệnh hệ thống sau khi được phê duyệt và gửi báo cáo thực thi.</td>
    </tr>
  </tbody>
</table>
<p>Đặc biệt, mỗi Agent trong Không gian làm việc đều có <strong>Hướng dẫn dự án (Project Instructions)</strong>, <strong>Tài liệu tham chiếu</strong> và <strong>Bộ nhớ dự án (Project Memory)</strong> tự động ghi nhớ bối cảnh xuyên suốt mọi đoạn chat.</p>

<hr style="margin: 2rem 0; border: none; border-top: 1px solid #e4e4e7;" />

<h2>2. Chat Nội Bộ Đa Tác Tử & Phê Duyệt Human-in-the-Loop</h2>
<p>Trong AgentHub, ranh giới giữa ứng dụng nhắn tin nội bộ và trợ lý AI hoàn toàn biến mất. Nhân sự có thể mở khung <strong>Chat nội bộ</strong> ngay bên cạnh màn hình làm việc hoặc chuyển sang giao diện phòng chat toàn màn hình.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-team-chat.png" alt="Phòng chat nội bộ tích hợp AI Agent trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.12);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Nhóm công việc cùng AI: Mời tới 5 Agent vào phòng chat nhóm và gọi trực tiếp bằng @mention để AI phản hồi ngay trong luồng thảo luận.</figcaption>
</figure>

<ul>
  <li><strong>Cộng tác đa Agent trong một nhóm:</strong> Người tạo nhóm có thể mời tối đa 5 Agent từ Thư viện vào phòng chat. Khi cần trợ lý nào hỗ trợ, thành viên chỉ cần gõ <code>@general</code>, <code>@sales</code> hoặc <code>@tech</code>.</li>
  <li><strong>Phản hồi song song không xung đột:</strong> Kiến trúc Webhook 2 chiều cho phép nhiều bot con cùng trả lời một yêu cầu gốc (<code>requestId</code> kèm <code>executorAgent</code>) và hiển thị gọn gàng ngay dưới tin nhắn yêu cầu.</li>
  <li><strong>Thẻ phê duyệt có chữ ký mật mã (Cryptographic Approval Flow):</strong> Khi Agent đề xuất một tác vụ quan trọng qua <code>team.agent.approval_request</code>, người có thẩm quyền có thể duyệt, sửa nội dung rồi duyệt, hoặc từ chối ngay trên thẻ. Quyết định <code>team.approval_decision</code> được ký bằng <code>HMAC-SHA256</code> với chuỗi chuẩn <code>canonicalString</code> đặt ngay đầu JSON body để chống giả mạo và chống cắt ngắn qua relay.</li>
</ul>

<hr style="margin: 2rem 0; border: none; border-top: 1px solid #e4e4e7;" />

<h2>3. Kho Tri Thức RAG Tiếng Việt & Trình Đọc / Xuất Báo Cáo Word, Excel</h2>
<p>Để AI trả lời chính xác theo quy chuẩn doanh nghiệp, AgentHub xây dựng phân hệ <strong>Kho tri thức (Knowledge Base RAG)</strong> và <strong>Trình xuất tài liệu trực tiếp</strong>:</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-knowledge.png" alt="Kho tri thức RAG trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Kho tri thức phân chia theo phòng ban (Toàn công ty, Ban Giám Đốc, Kế toán, Nhân sự) với chỉ mục đảo tiếng Việt tốc độ cao.</figcaption>
</figure>

<ol>
  <li><strong>Chỉ mục đảo RAG trong RAM:</strong> Tự động bóc tách nội dung từ file <code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.csv</code>, <code>.md</code>, <code>.txt</code> và lập chỉ mục từ khóa tiếng Việt không dấu/có dấu ngay trong bộ nhớ, trả kết quả truy xuất trong vài mili-giây.</li>
  <li><strong>Khởi tạo tệp Word & Excel tức thì:</strong> Từ bất kỳ câu trả lời nào của AI (hoặc qua lệnh <code>/word</code>, <code>/excel</code>, <code>/csv</code>), người dùng có thể xuất ngay thành file <code>.docx</code> hoặc bảng tính <code>.xlsx</code> chuẩn định dạng và mở xem trực tiếp trên khung <strong>Split-Screen Document Reader</strong> bên phải màn hình.</li>
</ol>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-reader.png" alt="Split-Screen Document Reader trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Trình đọc tài liệu Split-Screen hiển thị trực tiếp file BÁO CÁO TIẾN ĐỘ DỰ ÁN.docx vừa được AI khởi tạo.</figcaption>
</figure>

<hr style="margin: 2rem 0; border: none; border-top: 1px solid #e4e4e7;" />

<h2>4. Trung Tâm Kết Nối AI: Pool Bridge Đa Tài Khoản & Tạo Ảnh Trực Tiếp</h2>
<p>Ở tầng hạ tầng, AgentHub giải quyết bài toán chi phí và độ ổn định thông qua <strong>Cụm kết nối đa tài khoản (Multi-Account Bridge Pool)</strong>:</p>
<ul>
  <li><strong>Hợp nhất ChatGPT Web & Claude Pro/Max:</strong> Cho phép kết nối nhiều phiên tài khoản ChatGPT và Claude, tự động chọn phiên đang rảnh nhất (ít request nhất) và tự động failover sang phiên kế tiếp nếu gặp giới hạn tốc độ.</li>
  <li><strong>Tạo ảnh trực tiếp qua CDP:</strong> Hỗ trợ gõ lệnh <code>/anh</code> hoặc yêu cầu bằng ngôn ngữ tự nhiên để điều khiển phiên ChatGPT Web render và trích xuất ảnh PNG chất lượng cao ngay trong khung hội thoại.</li>
  <li><strong>Hiệu năng tối ưu:</strong> Toàn bộ tài nguyên giao diện được cache trong RAM kèm nén Brotli/Gzip (giảm hơn 75% dung lượng tải) và truyền phát phản hồi thời gian thực qua giao thức Server-Sent Events (SSE).</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/agenthub-connections.png" alt="Màn hình Kết nối AI trên AgentHub" style="width: 100%; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Màn hình Kết nối AI: Quản lý tài khoản ChatGPT, Claude Pro/Max, cấu hình Bot Webhook 2 chiều và công cụ MCP.</figcaption>
</figure>

<div style="background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%); color: #ffffff; padding: 2rem; border-radius: 12px; margin: 2.5rem 0; text-align: center;">
  <h3 style="color: #c4b5fd; margin-top: 0; font-size: 1.5rem;">Trải nghiệm Trực tiếp AgentHub Workspace</h3>
  <p style="color: #e0e7ff; max-width: 620px; margin: 0.5rem auto 1.5rem;">Khám phá không gian làm việc AI đa tác tử, Kho tri thức RAG và Chat nội bộ thông minh dành cho đội ngũ doanh nghiệp.</p>
  <a href="https://agenthub.nguyentronghuu.com" target="_blank" rel="noopener noreferrer" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-weight: 700; padding: 12px 28px; border-radius: 6px; text-decoration: none; transition: transform 0.2s;">
    Mở AgentHub Workspace ngay →
  </a>
</div>`
};

async function syncAgentHub() {
  console.log('1. Đồng bộ dự án AgentHub vào bảng projects trên Supabase...');
  const { data: existProject, error: selectProjErr } = await supabase
    .from('projects')
    .select('id, slug')
    .eq('slug', projectData.slug)
    .maybeSingle();

  if (selectProjErr) {
    console.error('Lỗi kiểm tra project:', selectProjErr);
  } else if (existProject) {
    const { error } = await supabase
      .from('projects')
      .update({ ...projectData, updated_at: new Date().toISOString() })
      .eq('id', existProject.id);
    if (error) console.error('Lỗi cập nhật project AgentHub:', error);
    else console.log('✅ Đã cập nhật dự án AgentHub trên Supabase!');
  } else {
    const { error } = await supabase
      .from('projects')
      .insert([{ ...projectData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }]);
    if (error) console.error('Lỗi thêm mới project AgentHub:', error);
    else console.log('✅ Đã thêm mới dự án AgentHub vào Supabase!');
  }

  console.log('2. Đồng bộ bài viết AgentHub vào bảng posts trên Supabase...');
  const { data: existPost, error: selectPostErr } = await supabase
    .from('posts')
    .select('id, slug')
    .eq('slug', postData.slug)
    .maybeSingle();

  if (selectPostErr) {
    console.error('Lỗi kiểm tra post:', selectPostErr);
  } else if (existPost) {
    const { error } = await supabase
      .from('posts')
      .update({ ...postData, updated_at: new Date().toISOString() })
      .eq('id', existPost.id);
    if (error) console.error('Lỗi cập nhật post AgentHub:', error);
    else console.log('✅ Đã cập nhật bài viết AgentHub trên Supabase!');
  } else {
    const { error } = await supabase
      .from('posts')
      .insert([{ ...postData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }]);
    if (error) console.error('Lỗi thêm mới post AgentHub:', error);
    else console.log('✅ Đã thêm mới bài viết AgentHub vào Supabase!');
  }
}

syncAgentHub();
