/* =====================================================================
 *  CV DATA — chỉ cần sửa file này để cập nhật nội dung website + CV PDF
 * ---------------------------------------------------------------------
 *  ẢNH (đặt tên file tuỳ ý — Vite tự nhận, thêm ảnh khi đang `npm run dev` là thấy ngay):
 *   - Ảnh đại diện:  src/assets/images/avatar/   (ưu tiên avatar.*, không có thì lấy ảnh đầu tiên)
 *   - Ảnh dự án:     src/assets/images/projects/<folder>/   (mọi ảnh .jpg/.png/.webp trong thư mục)
 *     Chọn ảnh bìa:          cover: 'ten-file.png'
 *     Sắp thứ tự ảnh:        images: ['a.png', 'b.png']   (ảnh khác trong thư mục vẫn hiện, xếp sau)
 *     Muốn ẩn ảnh nào thì chuyển nó ra khỏi thư mục.
 *
 *  LINK RIÊNG CHO TỪNG DỰ ÁN:  /projects/<folder>   (vd /projects/passbee)
 * ===================================================================== */

export default {
  // Tên miền chính: hiện ở góc trái menu, dùng cho sitemap, thẻ SEO và link chia sẻ
  siteUrl: 'https://dannydev.cv',

  // Các mục phụ đang ẩn cho website gọn. Đổi thành true để hiện lại (menu, đường dẫn, sitemap tự cập nhật).
  show: {
    experience: false, // phần "Học vấn & Kinh nghiệm" trên trang chủ (bản CV PDF vẫn luôn có)
    phone: false, //     số điện thoại ở phần Giới thiệu và Liên hệ (bản CV PDF vẫn có)
    location: false, //  địa điểm (bản CV PDF vẫn có)
    birthday: false, //  ngày sinh (bản CV PDF vẫn có)
    projectGithub: false, // link GitHub ở các dự án (thẻ dự án, trang chi tiết, nút "Xem tất cả repositories")
    github: false, //    khối "Hoạt động GitHub" dưới phần Dự án
    blog: false, //      trang /blog và mục Blog trong /admin (bài đã viết vẫn được giữ)
    uses: false, //      trang /uses: công cụ đang dùng
    now: false, //       trang /now: đang làm gì
    guestbook: false, // trang /guestbook: sổ lưu bút (cần thêm GitHub OAuth, xem backend/.env.example)
  },

  profile: {
    name: 'Đào Lâm Quang Qui',
    shortName: 'Qui',
    title: 'Software Engineer',
    orientation: 'Full-Stack Developer',
    // Các dòng chạy chữ ở phần đầu trang
    roles: ['Software Engineer', 'Full-Stack Developer', 'Node.js · Express · MySQL', 'AI-Assisted Development', 'Problem Solver'],
    intro: 'Tôi thích tìm tòi, học hỏi và tập trung làm những thứ mình thích — biến ý tưởng thành sản phẩm chạy thật.',
    summary:
      'Software Engineer định hướng Full-Stack, đảm nhận phát triển hầu hết các ứng dụng website, từ giao diện đến backend (Node.js, Express.js, MySQL). Sử dụng các AI agent (Codex, Claude, Cursor, Antigravity…) xuyên suốt quy trình phát triển để làm nhanh hơn và chất lượng hơn. Chủ động tìm lỗi, đề xuất giải pháp cải thiện hệ thống và luôn sẵn sàng học hỏi công nghệ mới.',
    avatar: '', // để trống = lấy ảnh trong src/assets/images/avatar/ (hoặc điền 1 URL ảnh đầy đủ)
    birthday: '02/10/2002',
    phone: '034 938 5176',
    zalo: '0349385176', // số Zalo cho nút "Nhắn Zalo" (link zalo.me/<số>). Để trống '' = ẩn mọi nút Zalo
    email: 'dlquangqui@gmail.com',
    location: 'TP. Hồ Chí Minh',
    links: [
      { key: 'github', label: 'GitHub', value: 'QuangQui2002', url: 'https://github.com/QuangQui2002', icon: 'fa-brands fa-github' },
    ],
  },

  // Mốc bắt đầu đi làm — dùng để tự tính số năm kinh nghiệm
  careerStart: '2023-02',

  experience: [
    {
      role: 'Software Engineer',
      company: '', // điền tên công ty nếu muốn hiển thị
      period: '10/2023 – Hiện tại',
      current: true,
      points: [
        'Đảm nhận phát triển hầu hết các ứng dụng website: từ hệ thống nội bộ đến các website và ứng dụng web khác.',
        'Phát triển Full-Stack: giao diện, API, cơ sở dữ liệu; xây dựng và hoàn thiện các chức năng phần mềm.',
        'Ứng dụng AI agent (Codex, Claude, Cursor, Antigravity…) cho toàn bộ quy trình: phân tích, viết code, review và tìm lỗi.',
      ],
    },
    {
      role: 'Intern',
      company: '',
      period: '02/2023 – 04/2023',
      points: [
        'Tham gia phát triển dự án.',
        'Tìm kiếm và phát hiện lỗi (Bug).',
        'Đề xuất giải pháp khắc phục và cải thiện hệ thống.',
      ],
    },
  ],

  education: [
    { school: 'Đại học Trà Vinh', major: 'Công nghệ thông tin', period: '2026 – Hiện tại', current: true },
    { school: 'Cao đẳng Kỹ thuật Cao Thắng', major: 'Công nghệ thông tin', period: '2020 – 2023' },
  ],

  // Mỗi nhóm 1 dòng; nên giữ số nhóm chẵn để lưới 2 cột trên web chia đều
  skills: [
    { group: 'Frontend', icon: 'fa-solid fa-palette', items: ['HTML/CSS', 'JavaScript', 'jQuery', 'Bootstrap', 'EJS'] },
    { group: 'Backend', icon: 'fa-solid fa-server', items: ['Node.js', 'Express.js', 'RESTful API', 'Authentication'] },
    { group: 'Database', icon: 'fa-solid fa-database', items: ['MySQL', 'Sequelize', 'Supabase'] },
    { group: 'Deploy', icon: 'fa-solid fa-cloud-arrow-up', items: ['Linux VPS', 'Nginx', 'PM2', 'Render', 'Vercel'] },
    { group: 'Công cụ', icon: 'fa-solid fa-screwdriver-wrench', items: ['Git', 'GitHub', 'VS Code', 'Debugging'] },
    { group: 'AI Agents', icon: 'fa-solid fa-robot', items: ['Codex', 'Claude', 'Cursor', 'Antigravity'] },
  ],

  github: { username: 'QuangQui2002', repos: 12 },

  /* -------------------------------------------------------------------
   * DỰ ÁN — mỗi dự án có 1 thư mục ảnh riêng trong images/projects/
   *  - folder:     tên thư mục ảnh (cũng là đường dẫn /projects/<folder>)
   *  - inCV:       true = đưa vào bản CV PDF
   *  - demo:       link demo (để '' nếu không có)
   *
   *  Trang case study /projects/<folder> — thêm các trường sau (mục nào trống thì ẩn):
   *    role: 'Full-Stack Developer (làm một mình)'   duration: '3 tháng · 2024'   team: '1 người'
   *    problem:  'Khách hàng / người dùng gặp vấn đề gì?'
   *    solution: 'Bạn giải quyết thế nào, kiến trúc ra sao?'
   *    challenges: ['Khó khăn — cách giải quyết', ...]
   *    results:    ['Kết quả đo được (giảm X%, phục vụ Y người…)', ...]
   *    lessons:    ['Bài học rút ra', ...]
   *  ⚠ Mô tả bên dưới đang ở dạng ngắn gọn — hãy cập nhật chi tiết thật.
   * ------------------------------------------------------------------- */
  projects: [
    {
      name: 'Walkie-Talkie Vietnam',
      folder: 'walkie_talkie',
      language: 'JavaScript',
      description: 'Hệ thống quản lý trung tâm ngoại ngữ, hỗ trợ quản lý học viên, giáo viên, lớp học, lịch giảng dạy, điểm danh và các hoạt động vận hành trung tâm.',
      highlights: [
        'Xây dựng hệ thống quản lý học viên, giáo viên và lớp học.',
        'Phát triển chức năng quản lý lịch giảng dạy và lịch học.',
        'Xây dựng hệ thống điểm danh và theo dõi tình hình học tập.',
        'Phát triển chức năng quản lý bài tập, tài liệu và thông báo.',
        'Thiết kế REST API và tích hợp cơ sở dữ liệu MySQL.',
        'Triển khai ứng dụng trên VPS Linux với Nginx và PM2.'
      ],
      tech: [
        'Node.js',
        'Express.js',
        'JavaScript',
        'EJS',
        'jQuery',
        'Bootstrap',
        'MySQL',
        'Sequelize',
        'REST API',
        'Nginx',
        'PM2'
      ],
      github: '',
      demo: '',
      cover: 'project_3.jpg',
      images: ['project_3.jpg', 'project_2.jpg'],
      inCV: true,
    },
    {
      name: 'Kinh Phật',
      folder: 'kinh_phat',
      language: 'Dart',
      description:
        'Ứng dụng mobile (Android / iOS) đọc kinh, chú, nghi thức và văn khấn Phật giáo, đọc offline hoàn toàn; kèm nghe tụng kinh, giảng pháp và bộ đếm niệm Phật.',
      highlights: [
        'Thư viện theo 4 danh mục: Kinh tụng, Thần chú, Nghi thức & Kệ, Văn khấn; có Đọc gần đây và Yêu thích.',
        'Màn hình đọc: chỉnh cỡ chữ, 3 màu nền (Sáng / Giấy cũ / Ban đêm), tự nhớ vị trí đang đọc.',
        'Tìm kiếm trong tiêu đề và nội dung, gõ có dấu hay không dấu đều ra kết quả.',
        'Nghe kinh: tụng kinh và giảng pháp theo album, phát nền khi tắt màn hình, điều khiển trên thanh thông báo, tua ±, chỉnh tốc độ 0.75x–1.5x, tự nhớ chỗ đang nghe.',
        'Niệm Phật: bộ đếm theo tràng hạt 108 hạt, rung nhẹ mỗi lần chạm, lưu tổng tích luỹ.',
        'Giao diện Material Design, hỗ trợ chế độ tối; thêm bài mới chỉ cần thêm file .txt, không phải sửa mã.',
      ],
      tech: ['Flutter', 'Dart', 'just_audio', 'SharedPreferences', 'Android / iOS'],
      github: '',
      demo: '',
      cover: '00_tong_hop_portfolio.png',
      inCV: true,
    },
    {
      name: 'Sổ Quán',
      folder: 'so_quan',
      language: 'JavaScript', // ⚠ kiểm tra lại ngôn ngữ chính
      description:
        'Phần mềm quản lý bán hàng (POS) cho quán cà phê – quán ăn: bán hàng tại quầy, in hóa đơn, quản lý thực đơn, nhân viên và thống kê doanh thu. Giao diện demo cho quán Danny Coffee.',
      highlights: [
        'Màn hình bán hàng: lọc món theo danh mục, tìm kiếm, mở nhiều đơn cùng lúc, ghi chú riêng từng món (ít đá, ít ngọt…).',
        'Áp dụng khuyến mãi (%) và VAT, thanh toán tiền mặt hoặc chuyển khoản.',
        'In hóa đơn khổ máy POS kèm mã QR Wi-Fi; tra cứu lịch sử hóa đơn theo ngày và in lại.',
        'Quản lý danh mục và món: giá, hình ảnh, trạng thái còn bán / ngừng bán.',
        'Tổng quan & thống kê theo khoảng thời gian: doanh thu theo ngày, phương thức thanh toán, món bán chạy.',
        'Phân quyền quản lý / nhân viên: nhân viên chỉ thấy Bán hàng, Danh mục và Hóa đơn.',
        'Cấu hình cửa hàng: tên, địa chỉ, logo, ảnh nền đăng nhập và màu chủ đạo của giao diện.',
      ],
      tech: ['JavaScript', 'HTML/CSS', 'REST API'], // ⚠ bổ sung backend / database thật
      github: 'https://github.com/QuangQui2002/soquan_manage',
      demo: '',
      // ảnh 1.jpg → 9.jpg tự xếp theo số, 1.jpg là ảnh bìa
      inCV: true,
    },
    {
      name: 'PassBee',
      folder: 'passbee',
      language: 'JavaScript', // ⚠ kiểm tra lại ngôn ngữ chính
      description:
        'Ứng dụng desktop Windows khoá ứng dụng và shortcut bằng mật khẩu, giúp bảo vệ quyền riêng tư và giữ sự tập trung khi làm việc.',
      highlights: [
        'Thêm ứng dụng cần bảo vệ từ tệp .exe hoặc shortcut .lnk, đặt mật khẩu riêng cho từng ứng dụng.',
        'Theo dõi tiến trình (Process Monitor) để chặn ứng dụng bị mở trực tiếp, bắt buộc nhập mật khẩu trước khi chạy.',
        'Bật / tắt bảo vệ, mở nhanh, đổi mật khẩu và gỡ bảo vệ cho từng ứng dụng.',
        'Cài đặt: chạy cùng Windows, khởi động ẩn, ẩn khi đóng (vẫn bảo vệ chạy nền), đặt mật khẩu mở chính PassBee.',
        'Giao diện hiện đại, hỗ trợ song ngữ Tiếng Việt / English.',
      ],
      tech: ['Windows Desktop', 'Process Monitor', 'Song ngữ VI / EN'], // ⚠ bổ sung framework thật
      github: 'https://github.com/QuangQui2002/passbee',
      demo: '',
      cover: '5.jpg', // màn hình chính có danh sách ứng dụng; các ảnh còn lại xếp 1 → 4
      inCV: true,
    },
    {
      name: 'Lesson Outline',
      folder: 'lesson_outline',
      language: 'JavaScript',
      description: 'Ứng dụng soạn và quản lý dàn ý bài học.',
      highlights: ['Tổ chức nội dung bài học theo cấu trúc.'],
      tech: ['JavaScript', 'HTML', 'Supabase', 'Render'],
      github: 'https://github.com/QuangQui2002/lesson_outline',
      demo: '',
      inCV: true,
    },
  ],

  /* -------------------------------------------------------------------
   * DỊCH VỤ — phần "Dịch vụ" trên trang chủ (/services); khách chọn dịch vụ ngay trong form Liên hệ
   * ------------------------------------------------------------------- */
  services: [
    {
      title: 'Website giới thiệu & landing page',
      icon: 'fa-solid fa-globe',
      desc: 'Website cho cá nhân, cửa hàng, doanh nghiệp nhỏ: đẹp trên mọi thiết bị, tải nhanh, dễ tìm thấy trên Google.',
      items: ['Thiết kế responsive', 'SEO cơ bản & chia sẻ mạng xã hội', 'Form liên hệ, bản đồ, mạng xã hội'],
    },
    {
      title: 'Website bán hàng',
      icon: 'fa-solid fa-cart-shopping',
      desc: 'Cửa hàng online của riêng bạn: khách xem sản phẩm, đặt hàng; bạn quản lý đơn ở một nơi.',
      items: ['Giỏ hàng & đặt hàng', 'Quản lý sản phẩm, đơn hàng', 'Thanh toán chuyển khoản, mã QR'],
    },
    {
      title: 'Ứng dụng web quản lý',
      icon: 'fa-solid fa-table-columns',
      desc: 'Phần mềm quản lý theo nghiệp vụ riêng: bán hàng (POS), trung tâm đào tạo, quản lý nội bộ.',
      items: ['Đăng nhập & phân quyền', 'Thống kê, báo cáo', 'In hoá đơn, xuất dữ liệu'],
    },
    {
      title: 'Ứng dụng mobile',
      icon: 'fa-solid fa-mobile-screen-button',
      desc: 'Ứng dụng điện thoại cho khách hàng hoặc nhân viên, dùng chung dữ liệu với website của bạn.',
      items: ['Android & iOS', 'Đồng bộ dữ liệu với website', 'Hỗ trợ đưa lên Google Play, App Store'],
    },
    {
      title: 'Thiết kế giao diện & đồ hoạ',
      icon: 'fa-solid fa-pen-ruler',
      desc: 'Thiết kế giao diện dễ dùng, đúng màu sắc thương hiệu; làm mới website hoặc ứng dụng đã cũ.',
      items: ['Giao diện website & ứng dụng (UI/UX)', 'Logo, banner, ảnh mạng xã hội', 'Làm mới giao diện cũ'],
    },
    {
      title: 'Ứng dụng desktop',
      icon: 'fa-solid fa-desktop',
      desc: 'Phần mềm chạy trực tiếp trên máy tính Windows: tiện ích, công cụ nội bộ, phần mềm tại quầy.',
      items: ['Cài đặt trên Windows', 'Tự động hoá thao tác lặp lại', 'Giao diện tiếng Việt / tiếng Anh'],
    },
    {
      title: 'Chatbot AI & tự động hoá',
      icon: 'fa-solid fa-robot',
      desc: 'Đưa AI vào website và công việc hằng ngày: trả lời khách, xử lý việc lặp lại, gửi thông báo.',
      items: ['Chatbot trả lời theo dữ liệu của bạn', 'Thông báo qua email, Telegram', 'Tự động hoá quy trình'],
    },
    {
      title: 'API & Backend',
      icon: 'fa-solid fa-server',
      desc: 'Xây dựng REST API với Node.js / Express, thiết kế cơ sở dữ liệu MySQL, tích hợp dịch vụ bên thứ ba.',
      items: ['Node.js · Express · MySQL', 'Thiết kế cơ sở dữ liệu', 'Tích hợp dịch vụ ngoài'],
    },
    {
      title: 'Triển khai & bảo trì',
      icon: 'fa-solid fa-screwdriver-wrench',
      desc: 'Đưa sản phẩm lên chạy thật và giữ cho nó ổn định: VPS, tên miền, sửa lỗi, nâng cấp tính năng.',
      items: ['VPS Linux · Nginx · PM2', 'Render · Vercel', 'Sửa lỗi & nâng cấp'],
    },
  ],
  // Link đặt lịch gọi (vd https://cal.com/ten-ban). Để trống = ẩn nút đặt lịch.
  booking: { url: '' },

  /* -------------------------------------------------------------------
   * CHỨNG CHỈ & THÀNH TÍCH — để trống mảng = ẩn phần này
   *   { name: 'Tên chứng chỉ', issuer: 'Đơn vị cấp', date: '2024', url: 'https://...' }
   * ------------------------------------------------------------------- */
  certificates: [],

  /* -------------------------------------------------------------------
   * NHẬN XÉT từ khách hàng / đồng nghiệp — để trống mảng = ẩn phần này
   * (chỉ đưa nhận xét thật, đã được người đó đồng ý)
   *   { name: 'Nguyễn Văn A', role: 'Chủ quán X', quote: 'Nội dung nhận xét…', avatar: '' }
   * ------------------------------------------------------------------- */
  testimonials: [],

  /* -------------------------------------------------------------------
   * TRANG /uses — công cụ đang dùng
   * ------------------------------------------------------------------- */
  uses: [
    {
      group: 'Viết code & AI',
      icon: 'fa-solid fa-code',
      items: [
        { name: 'VS Code', desc: 'Trình soạn thảo chính.' },
        { name: 'Codex · Claude · Cursor · Antigravity', desc: 'AI agent cho phân tích yêu cầu, viết code, review và tìm lỗi.' },
        { name: 'Git & GitHub', desc: 'Quản lý mã nguồn, lưu trữ dự án.' },
      ],
    },
    {
      group: 'Công nghệ hay dùng',
      icon: 'fa-solid fa-layer-group',
      items: [
        { name: 'Node.js · Express.js', desc: 'Backend và REST API.' },
        { name: 'MySQL · Sequelize · Supabase', desc: 'Cơ sở dữ liệu.' },
        { name: 'Vue 3 · Vite', desc: 'Website này được làm bằng Vue 3 + Vite.' },
        { name: 'jQuery · Bootstrap · EJS', desc: 'Giao diện cho các hệ thống quản lý.' },
      ],
    },
    {
      group: 'Triển khai',
      icon: 'fa-solid fa-cloud-arrow-up',
      items: [
        { name: 'VPS Linux · Nginx · PM2', desc: 'Chạy ứng dụng Node.js ổn định trên server riêng.' },
        { name: 'Render · Vercel', desc: 'Deploy nhanh cho website và dự án cá nhân.' },
      ],
    },
  ],

  /* -------------------------------------------------------------------
   * TRANG /now — đang làm gì (nhớ cập nhật "updated" mỗi lần sửa)
   * ------------------------------------------------------------------- */
  now: {
    updated: '2026-12',
    items: [
      'Làm Software Engineer, phát triển các ứng dụng website.',
      'Học Đại học Trà Vinh, ngành Công nghệ thông tin.',
      'Nhận làm website và ứng dụng web theo yêu cầu.',
      'Xây dựng lại website cá nhân này bằng Vue 3 + Express.',
    ],
  },
};
