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
   *  - folder:     tên thư mục ảnh
   *  - inCV:       true = đưa vào bản CV PDF
   *  - demo:       link demo (để '' nếu không có)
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
      cover: 'project_1.png',
      inCV: true,
    },
    {
      name: 'Sổ Quán',
      folder: 'so_quan',
      language: 'JavaScript', // ⚠ kiểm tra lại ngôn ngữ chính
      description:
        'Phần mềm quản lý bán hàng (POS) cho quán cà phê – quán ăn: bán hàng tại quầy, in hóa đơn, quản lý thực đơn, nhân viên và thống kê doanh thu. Giao diện demo cho quán Danny Coffee.',
      highlights: [
        'Màn hình bán hàng: lọc món theo danh mục, tìm kiếm, giỏ hàng có ghi chú riêng từng món (ít đá, ít ngọt…).',
        'Áp dụng khuyến mãi (%) và VAT, thanh toán tiền mặt hoặc chuyển khoản.',
        'In hóa đơn khổ máy POS kèm mã QR Wi-Fi; tra cứu lịch sử hóa đơn theo ngày và in lại.',
        'Quản lý danh mục và món: giá, hình ảnh, trạng thái còn bán / ngừng bán.',
        'Tổng quan & thống kê theo khoảng thời gian: doanh thu theo ngày, phương thức thanh toán, món bán chạy.',
        'Đăng nhập, quản lý tài khoản nhân viên và cấu hình thông tin cửa hàng.',
      ],
      tech: ['JavaScript', 'HTML/CSS', 'REST API'], // ⚠ bổ sung backend / database thật
      github: 'https://github.com/QuangQui2002/soquan_manage',
      demo: '',
      cover: 'login_tongquan.png',
      images: ['login_tongquan.png', 'banhang.png', 'hoadon.png', 'monan.png', 'thongke.png'],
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
        'Giao diện hiện đại, hỗ trợ song ngữ Tiếng Việt / English.',
      ],
      tech: ['Windows Desktop', 'Process Monitor', 'Song ngữ VI / EN'], // ⚠ bổ sung framework thật
      github: 'https://github.com/QuangQui2002/passbee',
      demo: '',
      cover: 'dashboard.png',
      images: ['dashboard.png', 'add.png', 'inputpass.png', 'changepass.png'],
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
};
