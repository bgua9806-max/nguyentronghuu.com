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
  title: 'MausBot × HaLong Social: Hệ sinh thái Điều phối Đa Tác Tử 24/7 qua MCP, CSKH AI & Tự Động Hóa Đa Kênh',
  slug: 'mausbot-halong-social',
  client: 'HaLong Agrochem / Enterprise Multi-Agent & Omnichannel Operations',
  year: '2026',
  link: '',
  category: 'Multi-Agent AI / MCP Orchestration / Omnichannel CRM',
  cover_image: '/images/mausbot-halong-cover.jpg',
  tech_stack: [
    'MausBot Multi-Agent Orchestrator (24/7)',
    'Model Context Protocol (48 MCP Tools)',
    'HaLong Social Web, B2B CRM & Draft Orders',
    'Local VM Linux Desktop & Safe Browser Emulation',
    'Prompt Caching Architecture (91% Cache Reads)',
    'Human-in-the-Loop Gate & Zalo Hot-Lead Alerting'
  ],
  seo_title: 'MausBot × HaLong Social | Hệ Sinh Thái Điều Phối AI Đa Tác Tử 24/7 Qua MCP & CSKH Đa Kênh',
  seo_description: 'Khám phá Case Study MausBot × HaLong Social: Kiến trúc tách 2 tầng qua 48 MCP Tools giúp dàn AI Agent chạy 24/7 với 91% Cache Reads, tự trực 96% chat, lên đơn nháp B2B chờ duyệt và đăng 371 bài/tuần an toàn.',
  status: 'completed',
  content: `<p class="lead">Nhiều doanh nghiệp e ngại rằng cho <strong>AI Agent chạy 24/7</strong> sẽ "đốt" tiền Token như đốt giấy và dễ sinh ảo giác sai lệch nghiệp vụ. <strong>MausBot × HaLong Social</strong> chứng minh điều ngược lại: khi tách rạch ròi <strong>"Đường ray dữ liệu cứng" (HaLong Social Web + Database)</strong> khỏi <strong>"Nhạc trưởng điều phối" (MausBot Orchestrator)</strong> qua giao thức <strong>MCP (48 công cụ chuyên biệt)</strong>, hệ thống vận hành gần như toàn bộ quy trình Marketing, CSKH, CRM B2B và báo cáo giao ban với <strong>91% Cache Reads</strong> và <strong>96% hội thoại được AI tự xử lý</strong>.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-halong-architecture.webp" alt="Sơ đồ kiến trúc thực chiến MausBot kết hợp HaLong Social qua MCP và Giả lập Người dùng" width="1600" height="1040" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 1: Kiến trúc 4 tầng thực chiến — Đóng gói khung chuẩn ban đầu, để MausBot điều phối 24/7 qua 48 MCP Tools xuống Hệ thống Quản trị Riêng, kết hợp Giả lập thao tác người dùng và Cảnh báo khẩn qua Zalo.</figcaption>
</figure>

<h3>1. Bối cảnh &amp; Thách thức: Vì sao 90% mô hình "Nhồi dữ liệu vào Chatbot" thất bại khi vào vận hành thật?</h3>
<p>Khi triển khai AI cho một doanh nghiệp sản xuất &amp; phân phối đa kênh (vừa bán lẻ nhà vườn, vừa chốt sỉ đại lý/OEM, vừa tuyển dụng công nhân liên tục trên hàng loạt Fanpage &amp; hội nhóm), cách làm truyền thống nhanh chóng bộc lộ 4 điểm gãy chí mạng:</p>
<ul>
  <li><strong>Bắt AI ôm dữ liệu thô trong khung chat:</strong> Nhét bảng giá, tồn kho, lịch sử chat hay đơn hàng vào prompt khiến chi phí Token phình to theo cấp số nhân, phản hồi chậm và dễ báo nhầm giá sỉ/chính sách đại lý.</li>
  <li><strong>Nền tảng mạng xã hội siết chặt API:</strong> Các công cụ đăng bài truyền thống bó tay trước nhu cầu đăng xoay vòng hàng trăm hội nhóm, Facebook Reels, Threads hay tương tác đẩy bài tự nhiên theo khung giờ.</li>
  <li><strong>Nỗi sợ mất kiểm soát khi Bot tự hành động:</strong> Doanh nghiệp muốn AI chốt đơn và tự học kịch bản mới, nhưng tuyệt đối không thể để AI tự ý sửa kho tri thức gốc hay xác nhận đơn hàng sỉ hàng trăm thùng khi chưa có người duyệt giá cước.</li>
  <li><strong>Đứt gãy phản ứng với khách nóng ngoài giờ:</strong> Khách sỉ B2B, ứng viên hẹn phỏng vấn gấp hoặc ca khiếu nại phát sinh lúc 21h–23h dễ bị bỏ lỡ nếu không có cơ chế đẩy cảnh báo tức thời về đúng người phụ trách.</li>
</ul>

<h3>2. Kiến trúc Giải pháp 5 Mũi Nhọn của MausBot × HaLong Social</h3>
<p>Thay vì cố dạy một con chatbot làm mọi thứ bằng lời nhắc, chúng tôi dùng code cứng xây một <strong>hệ thống đường ray dữ liệu độc lập (HaLong Social)</strong> rồi đặt <strong>MausBot</strong> làm trung tâm điều phối đa tác tử chạy ngay trên hạ tầng doanh nghiệp:</p>

<h4>A. HaLong Social Executive Hub: Trực Chiến 96% Hội Thoại 24/7 &amp; Tự Động Lên Đơn Nháp B2B</h4>
<p><strong>HaLong Social</strong> vận hành như bộ não dữ liệu và trung tâm điều hành hợp nhất cho toàn doanh nghiệp (Kinh doanh, Marketing, Nhân sự, Quản trị):</p>
<ul>
  <li><strong>Trực đa Fanpage liên tục 24/7:</strong> Kết nối đồng thời 8/8 Fanpage trực tuyến, AI tự động phản hồi khoảng <strong>96% hội thoại tự nhiên</strong> đúng giọng thương hiệu với <strong>0 ca tồn đọng chờ nhân viên</strong>.</li>
  <li><strong>Tự gom hồ sơ CRM 360° ngay trong luồng chat:</strong> Trong lúc tư vấn, hệ thống âm thầm bóc tách Tên, Số điện thoại, Khu vực, Quy mô đại lý/nhà vườn và nhu cầu sản phẩm để hoàn thiện hồ sơ khách hàng mà nhân viên không phải nhập tay.</li>
  <li><strong>Tự dựng "Đơn hàng nháp B2B" chờ duyệt (Human-in-the-Loop):</strong> Ngay khi khách chốt số lượng, AI tự khởi tạo đơn nháp đầy đủ danh mục sản phẩm, quy cách thùng và đẩy thẳng lên khối <em>"Cần xử lý ngay"</em> kèm nút <strong>Chat ↗</strong> và <strong>CRM ↗</strong> 1-click — giữ trọn chốt kiểm soát của con người ở khâu giá sỉ và cước vận chuyển.</li>
  <li><strong>Đo lường xuyên suốt từ Ads tới Đơn hàng:</strong> Liên thông trực tiếp chỉ số chi tiêu Meta Ads (CPA ~23.095đ) tới số hội thoại, số SĐT khách sỉ B2B và sản lượng thùng thực tế trên cùng một biểu đồ xu hướng.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-halong-cover.webp" alt="Bảng điều hành Tổng quan HaLong Social: AI tự xử lý 96% hội thoại và 7 đơn hàng nháp B2B chờ duyệt" width="1024" height="568" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 2: Bảng điều hành HaLong Social — 8/8 Fanpage trực tuyến, AI tự xử lý 96% hội thoại, tự bóc tách SĐT khách sỉ B2B và đẩy sẵn 7 đơn hàng nháp (273 thùng) chờ nhân sự bấm duyệt.</figcaption>
</figure>

<h4>B. Vận Hành Đa Tác Tử 24/7 Siêu Tiết Kiệm: 91% Cache Reads Qua Cầu Nối 48 MCP Tools</h4>
<p>Điểm cốt lõi giúp chi phí vận hành hằng ngày nhẹ tênh nằm ở cách phân công trách nhiệm giữa <strong>Code</strong> và <strong>AI</strong>: toàn bộ tính toán, lọc dữ liệu, đối chiếu bảng giá và lưu trữ do backend HaLong Social gánh; <strong>MausBot</strong> chỉ gọi đúng <strong>48 công cụ MCP</strong> để nhận dữ liệu đã nén gọn và ra quyết định.</p>
<p>Mỗi phòng ban được tổ chức thành một đội ngũ AI chuyên trách trong giao diện trực quan như ứng dụng nhắn tin: <strong>MausBot (Điều phối trưởng)</strong>, <strong>MKT Điều phối</strong>, <strong>HR Điều phối</strong>, <strong>ADS Media Buyer &amp; ROAS</strong>, <strong>MKT Content Writer</strong>, <strong>MKT Publisher</strong>, <strong>MKT Video Editor</strong> và <strong>Phòng IT</strong>. Đo lường thực tế trên biểu đồ vận hành 24/7 từ Thứ 2 đến Chủ Nhật cho thấy tỷ lệ <strong>Cache Reads đạt tới 91%</strong>, Fresh Input chỉ <strong>8%</strong> và Output chưa tới <strong>1%</strong>.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-91pct-cache.webp" alt="Thống kê MausBot vận hành 24/7 cả tuần với 91% Cache Reads và đội ngũ Agent phòng ban" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 3: Biểu đồ nhiệt hoạt động 24/7 của dàn Agent trên MausBot — 91% lưu lượng là Cache Reads, tối ưu triệt để chi phí Token vận hành dài hạn.</figcaption>
</figure>

<h4>C. Máy Tính Ảo Linux VM &amp; Giả Lập Thao Tác Người Dùng Có Phanh An Toàn (371 Bài/Tuần)</h4>
<p>Để giải bài toán các nền tảng không mở API hoặc bóp tương tác, MausBot được trang bị <strong>Local VM Linux Desktop &amp; trình duyệt Chrome độc lập</strong> kết hợp động cơ giả lập hành vi người dùng thật của HaLong Social:</p>
<ul>
  <li><strong>Phủ kín đa kênh tự động:</strong> Xoay vòng đăng bài trên Fanpage, Facebook Reels, Threads và hàng trăm hội nhóm mục tiêu, đạt sản lượng thực tế <strong>371 bài xuất bản/tuần</strong> hoàn toàn tự động.</li>
  <li><strong>Phân làn khung giờ &amp; Phanh bảo vệ tự động:</strong> Tự động né khung giờ ca nghỉ, giãn cách tự nhiên giữa các lượt đăng và kích hoạt cơ chế <strong>tự phanh tạm dừng</strong> ngay khi phát hiện cập nhật hệ thống hoặc dấu hiệu giới hạn từ nền tảng — bảo vệ an toàn tuyệt đối cho dàn tài khoản doanh nghiệp.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/halong-social-371-posts.webp" alt="Lịch đăng đa kênh HaLong Social tự động xuất bản 371 bài/tuần xoay vòng Fanpage, Reels, Threads và Hội nhóm" width="1024" height="569" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 4: Lịch xuất bản đa kênh với 371 bài đã đăng trong tuần (Fanpage, Reels, Threads, Hội nhóm xoay vòng) kèm cơ chế tự phanh an toàn.</figcaption>
</figure>

<h4>D. Kho Tri Thức AI Tự Học Hàng Tuần Qua "Cổng Duyệt An Toàn" (Zero-Corruption Gate)</h4>
<p>Một hệ thống CSKH thông minh phải ngày càng khôn hơn theo thời gian nhưng <strong>không được phép tự ý sửa dữ liệu gốc</strong>. Đúng <strong>20:00 tối Chủ Nhật</strong> hàng tuần, HaLong Social tự động quét lại hàng trăm cuộc hội thoại trong 7 ngày để phân tích 3 mũi dữ liệu:</p>
<ol>
  <li><strong>Câu hỏi mới ngoài FAQ:</strong> Những thắc mắc thực tế của khách hàng/ứng viên mà kho tri thức chưa có câu trả lời chuẩn.</li>
  <li><strong>Điểm rơi hội thoại:</strong> Phát hiện các đoạn trả lời kết thúc cụt, thiếu câu hỏi mở xin SĐT hoặc viết đoạn quá dài khó đọc trên điện thoại.</li>
  <li><strong>Mẫu trả lời chốt tốt:</strong> Chắt lọc những câu tư vấn mang về SĐT thực tế để nhân bản thành kịch bản chuẩn.</li>
</ol>
<p>Mọi đề xuất đều dừng tại <strong>Cổng duyệt an toàn</strong> với 3 thao tác <code>Duyệt</code> · <code>Sửa</code> · <code>Thử nhanh</code> kèm lịch sử hoàn nguyên — đảm bảo <strong>0% rủi ro AI tự làm sai lệch chính sách công ty</strong>.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/halong-social-self-learning.webp" alt="Kho Tri thức AI tự học hàng tuần qua Cổng duyệt an toàn trên HaLong Social" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 5: Phân hệ Tri thức AI Tự học hàng tuần — Tự quét 251 lượt chat/tuần và đề xuất kịch bản mới vào Cổng chờ duyệt an toàn.</figcaption>
</figure>

<h4>E. Phòng Giao Ban Tự Chủ Của Dàn "Trưởng Phòng AI" &amp; Cảnh Báo Nóng Qua Zalo</h4>
<p>Cuối mỗi ngày, các Agent điều phối tự động họp giao ban trong <strong>Nhóm Quản Trị</strong> trên MausBot để gửi bản <strong>[TỔNG KẾT ĐIỀU HÀNH CÔNG TY]</strong> cô đọng cho lãnh đạo:</p>
<ul>
  <li><strong>Lọc sạch số liệu thật:</strong> Tự bóc tách khách mua/ứng viên thật khỏi tin nhắn test hay môi giới, báo cáo rõ tỷ lệ chuyển đổi từ hỏi hàng → SĐT → báo giá → đơn hàng/lịch hẹn xưởng.</li>
  <li><strong>Tự điều phối chống xung đột liên phòng ban:</strong> Tự động dời lịch Reels của Phòng Nhân sự ra ngoài khung giờ vàng của Phòng Marketing, nhắc xử lý dứt điểm bình luận tồn và giữ nguyên khóa ngân sách ở các kênh đang đóng băng.</li>
  <li><strong>Cảnh báo khẩn cấp qua Zalo:</strong> Hễ xuất hiện khách sỉ B2B/OEM lớn, lịch hẹn phỏng vấn gấp hay tình huống khiếu nại vượt thẩm quyền, Agent chủ động nhắn thẳng qua Zalo gọi đúng nhân sự phụ trách vào tiếp ứng ngay — <strong>0% lọt khách</strong>.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-ai-briefing.webp" alt="Nhóm Quản Trị trên MausBot nơi các Trưởng phòng AI tự họp giao ban và tổng kết điều hành cuối ngày" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Hình 6: Nhóm Quản Trị trên MausBot — Dàn Trưởng phòng AI tự tổng kết phễu, phân làn lịch đăng liên phòng ban và báo cáo điều hành cuối ngày.</figcaption>
</figure>

<h3>3. Kết quả Định lượng &amp; Giá trị Chuyển đổi Vận hành</h3>
<ul>
  <li><strong>96% hội thoại được AI trực và xử lý trọn vẹn 24/7</strong> trên toàn bộ hệ thống Fanpage với 0 ca tồn đọng chờ nhân viên.</li>
  <li><strong>91% Cache Reads trên gần 10 tỷ Token điều phối</strong> chạy phủ kín Thứ 2 – Chủ Nhật, giúp chi phí vận hành thực tế cực thấp sau giai đoạn đóng gói ban đầu.</li>
  <li><strong>371 bài xuất bản tự động mỗi tuần</strong> xoay vòng đa kênh (Fanpage, Reels, Threads, Hội nhóm) với cơ chế giả lập người dùng thật và tự phanh bảo vệ tài khoản.</li>
  <li><strong>Khép kín 100% phễu từ Quảng cáo → Hội thoại → Hồ sơ CRM → Đơn nháp B2B chờ duyệt</strong>, đồng thời nâng cấp tri thức đều đặn mỗi tuần qua Cổng duyệt an toàn.</li>
</ul>

<div style="background: linear-gradient(135deg, #18181b 0%, #27272a 100%); color: #ffffff; padding: 2rem; border-radius: 12px; margin: 2.5rem 0; text-align: center;">
  <h3 style="color: #fbbf24; margin-top: 0; font-size: 1.5rem;">Xây dựng Hệ sinh thái AI Agent 24/7 Cho Doanh nghiệp Bạn?</h3>
  <p style="color: #d4d4d8; max-width: 620px; margin: 0.5rem auto 1.5rem;">Nếu đội ngũ của bạn đang tốn hàng trăm giờ mỗi tháng cho CSKH lặp lại, lên đơn thủ công và đăng bài đa kênh, hãy trao đổi trực tiếp để thiết kế kiến trúc MausBot + MCP may đo riêng cho quy trình của bạn.</p>
  <a href="/contact" style="display: inline-block; background: #f59e0b; color: #18181b; font-weight: 700; padding: 12px 28px; border-radius: 9999px; text-decoration: none;">
    Đặt lịch tư vấn kiến trúc →
  </a>
</div>`
};

const postData = {
  title: "Giải Mã Kiến Trúc Chạy AI Agent 24/7 Mà Không 'Đốt' Token: Kết Hợp MausBot, Giao Thức MCP & Hệ Thống Quản Trị Riêng",
  slug: 'kien-truc-mausbot-mcp-van-hanh-ai-agent-24-7-tiet-kiem-token',
  category: 'AI Architecture & MCP',
  cover_image: '/images/mausbot-halong-blog-cover.jpg',
  seo_title: 'Kiến Trúc MausBot + MCP Chạy AI Agent 24/7 Với 91% Cache Reads | Nguyễn Trọng Hữu',
  seo_description: 'Phân tích thực chiến cách tách kiến trúc MausBot Orchestrator và hệ thống Web/CRM riêng (HaLong Social) qua MCP để đạt 91% Cache Reads, tự xử lý 96% chat, lên đơn nháp B2B và chạy 371 bài đa kênh/tuần.',
  status: 'published',
  content: `<h2>Cú lầm tưởng lớn nhất khi đưa AI Agent vào doanh nghiệp</h2>
<p>Nhiều chủ doanh nghiệp và anh em làm kỹ thuật đều có chung một nỗi lo: <em>"Cho AI Agent chạy 24/7 trong công ty chắc chắn sẽ đốt tiền Token như đốt giấy, mà lỡ AI nhớ nhầm bảng giá hay tự chốt đơn sai thì hậu quả còn lớn hơn."</em></p>
<p>Sự thật từ quá trình trực tiếp xây dựng và vận hành hệ sinh thái <strong>MausBot × HaLong Social</strong> cho doanh nghiệp lại hoàn toàn ngược lại: <strong>nếu tách đúng kiến trúc, lúc vận hành thực tế cực kỳ ít tốn Token</strong> — phần nặng công nhất chỉ nằm ở khâu thiết kế hệ thống và đóng gói quy trình ban đầu.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-halong-architecture.webp" alt="Sơ đồ kiến trúc MausBot kết hợp Hệ thống Quản trị Riêng qua MCP" width="1600" height="1040" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Sơ đồ kiến trúc 2 tầng tách biệt: Code cứng xây đường ray dữ liệu, MausBot làm nhạc trưởng điều phối qua 48 MCP Tools.</figcaption>
</figure>

<h2>1. Nguyên tắc vàng: Đừng bắt AI ôm dữ liệu — Hãy dựng Hệ thống Riêng rồi nối qua MCP</h2>
<p>Sai lầm phổ biến nhất của 90% dự án AI Agent hiện nay là nhồi toàn bộ bảng giá, lịch sử hội thoại, danh sách khách hàng và quy trình vào prompt để Bot "tự nhớ". Cách làm này vừa tốn Token ở mỗi lượt gọi, vừa khiến mô hình dễ sinh ảo giác.</p>
<p>Thay vào đó, chúng tôi tách hệ thống thành hai tầng độc lập nhưng liên thông chặt chẽ:</p>
<ul>
  <li><strong>Tầng Đường Ray Dữ Liệu (HaLong Social Web + Database):</strong> Lưu trữ toàn bộ CRM khách hàng, đơn hàng nháp, kho sản phẩm, kho tri thức FAQ, lịch xuất bản đa kênh và quy tắc an toàn ngay trên máy chủ riêng của doanh nghiệp.</li>
  <li><strong>Tầng Nhạc Trưởng Điều Phối (MausBot Orchestrator):</strong> Kết nối xuống hệ thống riêng thông qua <strong>48 công cụ MCP (Model Context Protocol)</strong>. Code cứng lo toàn bộ việc nặng, truy vấn và tính toán; AI chỉ đọc đúng dữ liệu đã nén gọn để suy luận và ra quyết định.</li>
</ul>

<table style="width: 100%; border-collapse: collapse; margin: 1.5rem 0;">
  <thead>
    <tr style="border-bottom: 2px solid #e4e4e7; text-align: left;">
      <th style="padding: 10px 12px;">Tiêu chí vận hành</th>
      <th style="padding: 10px 12px;">Chatbot / Agent nhồi Prompt truyền thống</th>
      <th style="padding: 10px 12px; color: #b45309;">Kiến trúc MausBot + Hệ thống Riêng (MCP)</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Chi phí Token 24/7</td>
      <td style="padding: 10px 12px;">Gửi lại toàn bộ ngữ cảnh mỗi lượt → tốn kém, khó mở rộng.</td>
      <td style="padding: 10px 12px;"><strong>91% Cache Reads</strong>, Fresh Input chỉ 8%, Output &lt; 1%.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Độ chính xác dữ liệu</td>
      <td style="padding: 10px 12px;">Dễ ảo giác bảng giá, nhầm tồn kho khi chat dài.</td>
      <td style="padding: 10px 12px;">Truy xuất trực tiếp từ DB qua MCP, 100% bám dữ liệu chuẩn.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Kiểm soát rủi ro</td>
      <td style="padding: 10px 12px;">Khó kiểm soát khi Bot tự chốt đơn hoặc tự đổi kịch bản.</td>
      <td style="padding: 10px 12px;">Đơn nháp B2B &amp; Tri thức tự học đều qua <strong>Cổng duyệt con người</strong>.</td>
    </tr>
    <tr style="border-bottom: 1px solid #f4f4f5;">
      <td style="padding: 10px 12px; font-weight: 600;">Tự động hóa đa nền tảng</td>
      <td style="padding: 10px 12px;">Bị trói tay khi Facebook/Threads/Hội nhóm giới hạn API.</td>
      <td style="padding: 10px 12px;">Giả lập thao tác người dùng trên VM có phanh an toàn (<strong>371 bài/tuần</strong>).</td>
    </tr>
  </tbody>
</table>

<h2>2. Minh chứng thực tế: 91% Cache Reads khi vận hành phủ kín Thứ 2 – Chủ Nhật</h2>
<p>Giai đoạn tốn công nhất là bước khởi tạo: thiết kế kiến trúc, dựng giao diện Web quản trị, viết bộ MCP tools tinh gọn và đóng gói các kịch bản tự động hóa. Một khi khung hệ thống đã ổn định và đi vào guồng, chi phí chạy hằng ngày cực kỳ nhẹ.</p>
<p>Trên bảng thống kê thực tế của <strong>MausBot</strong> khi điều phối đội ngũ Agent Marketing, Kinh doanh, CSKH, Nhân sự và IT suốt 7 ngày/tuần, trong tổng lưu lượng gần 10 tỷ Token: <strong>91% là Cache Reads</strong>, <strong>Fresh Input chỉ chiếm 8%</strong> và <strong>Output chưa tới 1%</strong>.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-91pct-cache.webp" alt="MausBot Heatmap 24/7 và tỷ lệ 91% Cache Reads thực tế" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Bảng thống kê vận hành thực tế trên MausBot: Dàn Agent trực xuyên suốt 24/7 với 91% Cache Reads.</figcaption>
</figure>

<h2>3. Cắm Fanpage CSKH: Tự xử lý 96% hội thoại, gom hồ sơ CRM &amp; lên Đơn nháp B2B</h2>
<p>Khi nối trực tiếp vào hệ thống Fanpage doanh nghiệp qua <strong>HaLong Social</strong>, AI không chỉ trả lời câu hỏi chung chung mà vận hành đúng như một chuyên viên CSKH kỳ cựu:</p>
<ul>
  <li>Tự trực và giải quyết trọn vẹn <strong>96% hội thoại tự nhiên</strong> đúng giọng thương hiệu, giảm tối đa độ trễ phản hồi.</li>
  <li>Âm thầm bóc tách thông tin khách hàng (tên, SĐT, khu vực, nhu cầu mua lẻ hay sỉ đại lý/OEM) để tự động làm giàu hồ sơ CRM.</li>
  <li>Khi khách chốt số lượng, AI lập sẵn <strong>Đơn hàng nháp</strong> đẩy thẳng về bảng <em>"Cần xử lý ngay"</em> chờ nhân sự kiểm tra giá cước và bấm Duyệt — vừa tăng tốc độ phục vụ, vừa giữ chốt kiểm soát của con người ở khâu tài chính.</li>
</ul>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-halong-cover.webp" alt="Dashboard HaLong Social với 96% hội thoại AI tự xử lý và 7 đơn hàng nháp chờ duyệt" width="1024" height="568" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">HaLong Social tổng hợp phễu từ Meta Ads → 96% chat AI tự xử lý → SĐT khách sỉ B2B → 7 đơn nháp chờ duyệt.</figcaption>
</figure>

<h2>4. Vũ khí lợi hại nhất: MausBot điều phối + Giả lập thao tác người dùng có phanh an toàn</h2>
<p>Điểm tạo ra khác biệt lớn nhất không nằm ở chỗ AI viết văn hay, mà ở việc kết hợp <strong>MausBot</strong> với <strong>cơ chế giả lập thao tác người dùng thật</strong> trên môi trường máy tính ảo cô lập. Nhờ có lịch giãn cách thông minh, tự né khung giờ nghỉ và cơ chế tự phanh chống khóa nick, gần như mọi đầu việc lặp lại hằng ngày — từ đăng đa kênh Facebook/Reels/Threads cho tới xoay vòng hàng trăm hội nhóm (<strong>371 bài/tuần</strong>) — đều chạy trơn tru tự động.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/halong-social-371-posts.webp" alt="Lịch đăng đa kênh tự động 371 bài mỗi tuần trên HaLong Social" width="1024" height="569" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">371 bài đăng/tuần được tự động phân bổ theo khung giờ an toàn trên đa nền tảng và hội nhóm.</figcaption>
</figure>

<h2>5. Tri thức AI tự học hàng tuần &amp; Phòng giao ban tự chủ của dàn Trưởng phòng AI</h2>
<p>Để hệ thống ngày càng sắc bén mà không bao giờ "tự phá" dữ liệu chuẩn, tối Chủ Nhật hằng tuần hệ thống tự quét hàng trăm cuộc hội thoại thực tế để đề xuất kịch bản mới vào <strong>Cổng duyệt an toàn</strong> (0% tự sửa kho chính thức). Đồng thời, cuối mỗi ngày dàn Agent trưởng phòng tự họp giao ban trong <strong>Nhóm Quản Trị</strong>, tự phân làn lịch đăng tránh đè giờ vàng giữa các phòng ban và bắn <strong>cảnh báo Zalo tức thì</strong> mỗi khi có khách sỉ lớn hay ca khẩn cấp cần người thật tiếp ứng.</p>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/halong-social-self-learning.webp" alt="Tri thức AI tự học hàng tuần qua Cổng duyệt an toàn" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Mọi câu hỏi mới ngoài FAQ và mẫu chốt SĐT hiệu quả đều đi qua Cổng duyệt an toàn trước khi áp dụng.</figcaption>
</figure>

<figure style="margin: 2.5rem 0; text-align: center;">
  <img src="/images/mausbot-ai-briefing.webp" alt="Nhóm Quản Trị nơi các Trưởng phòng AI tự họp giao ban cuối ngày" width="1024" height="570" loading="lazy" decoding="async" style="width: 100%; height: auto; border-radius: 12px; border: 1px solid #e4e4e7; box-shadow: 0 10px 30px -5px rgba(0,0,0,0.08);" />
  <figcaption style="margin-top: 0.75rem; font-size: 0.875rem; color: #71717a; font-style: italic;">Báo cáo giao ban tự động cuối ngày trong Nhóm Quản Trị: lọc sạch số liệu thật và phân bổ trọng tâm ngày kế tiếp.</figcaption>
</figure>

<h2>Kết luận: Code cứng xây đường ray — AI làm nhạc trưởng điều phối</h2>
<p>Tư duy bền vững nhất khi đưa AI vào vận hành doanh nghiệp không phải là tìm một câu prompt thần kỳ, mà là <strong>dùng phần mềm xây bộ khung dữ liệu và quy tắc thật chắc, rồi để AI Agent đứng trên đường ray đó điều phối qua MCP</strong>. Bạn có thể xem chi tiết thông số kỹ thuật và toàn bộ câu chuyện triển khai tại <a href="/projects/mausbot-halong-social">Case Study MausBot × HaLong Social</a> hoặc <a href="/contact">liên hệ trao đổi trực tiếp</a> để khảo sát bài toán tự động hóa cho doanh nghiệp của mình.</p>`
};

async function syncMausBotHaLong() {
  console.log('1. Đồng bộ dự án MausBot × HaLong Social vào bảng projects trên Supabase...');
  const { data: existProject, error: selectProjErr } = await supabase
    .from('projects')
    .select('id, slug')
    .eq('slug', projectData.slug)
    .maybeSingle();

  if (selectProjErr) {
    console.error('Lỗi kiểm tra project:', selectProjErr);
    process.exit(1);
  } else if (existProject) {
    const { error } = await supabase
      .from('projects')
      .update({ ...projectData, updated_at: new Date().toISOString() })
      .eq('id', existProject.id);
    if (error) {
      console.error('Lỗi cập nhật project MausBot × HaLong Social:', error);
      process.exit(1);
    }
    console.log('✅ Đã cập nhật dự án MausBot × HaLong Social trên Supabase!');
  } else {
    const { error } = await supabase
      .from('projects')
      .insert([{ ...projectData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }]);
    if (error) {
      console.error('Lỗi thêm mới project MausBot × HaLong Social:', error);
      process.exit(1);
    }
    console.log('✅ Đã thêm mới dự án MausBot × HaLong Social vào Supabase!');
  }

  console.log('2. Đồng bộ bài viết Kiến trúc MausBot × MCP vào bảng posts trên Supabase...');
  const { data: existPost, error: selectPostErr } = await supabase
    .from('posts')
    .select('id, slug')
    .eq('slug', postData.slug)
    .maybeSingle();

  if (selectPostErr) {
    console.error('Lỗi kiểm tra post:', selectPostErr);
    process.exit(1);
  } else if (existPost) {
    const { error } = await supabase
      .from('posts')
      .update({ ...postData, updated_at: new Date().toISOString() })
      .eq('id', existPost.id);
    if (error) {
      console.error('Lỗi cập nhật post MausBot × MCP:', error);
      process.exit(1);
    }
    console.log('✅ Đã cập nhật bài viết Kiến trúc MausBot × MCP trên Supabase!');
  } else {
    const { error } = await supabase
      .from('posts')
      .insert([{ ...postData, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }]);
    if (error) {
      console.error('Lỗi thêm mới post MausBot × MCP:', error);
      process.exit(1);
    }
    console.log('✅ Đã thêm mới bài viết Kiến trúc MausBot × MCP vào Supabase!');
  }
}

syncMausBotHaLong();
