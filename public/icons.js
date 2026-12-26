// Bộ icon 3D Sơn Mài & Vàng 24K Chủ đề Tết Nguyên Đán — Kẻng BBQ
// - ic('tên')  → Icon SVG 3D đa lớp (gradient khối cầu, ánh kim 24K, bóng đổ & specular highlight).
// - gi('tên')  → Icon 3D trong ô kính mờ (class .gi).
// - Shared SVG <defs> gắn vào document.documentElement nên không bao giờ bị xóa khi render lại <body>.

const DEFS_ID = 'tetIcon3DDefs';
const DEFS_SVG = `<defs>
  <radialGradient id="t3-gold" cx="32%" cy="26%" r="74%">
    <stop offset="0%" stop-color="#FFFCE6"/>
    <stop offset="32%" stop-color="#FDE078"/>
    <stop offset="72%" stop-color="#D99422"/>
    <stop offset="100%" stop-color="#7D4806"/>
  </radialGradient>
  <linearGradient id="t3-gold-v" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#FFF8D2"/>
    <stop offset="45%" stop-color="#F2BF49"/>
    <stop offset="100%" stop-color="#9A5B0C"/>
  </linearGradient>
  <radialGradient id="t3-red" cx="32%" cy="24%" r="76%">
    <stop offset="0%" stop-color="#FF7A6B"/>
    <stop offset="34%" stop-color="#DC2630"/>
    <stop offset="76%" stop-color="#8C0D16"/>
    <stop offset="100%" stop-color="#4A040A"/>
  </radialGradient>
  <linearGradient id="t3-red-v" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#F5474C"/>
    <stop offset="55%" stop-color="#B81420"/>
    <stop offset="100%" stop-color="#5E060D"/>
  </linearGradient>
  <radialGradient id="t3-lantern" cx="44%" cy="38%" r="64%">
    <stop offset="0%" stop-color="#FFFFF0"/>
    <stop offset="28%" stop-color="#FFE173"/>
    <stop offset="62%" stop-color="#F24B2E"/>
    <stop offset="100%" stop-color="#8A0914"/>
  </radialGradient>
  <radialGradient id="t3-leaf" cx="30%" cy="24%" r="78%">
    <stop offset="0%" stop-color="#9DF08E"/>
    <stop offset="38%" stop-color="#3BB359"/>
    <stop offset="78%" stop-color="#1A6E35"/>
    <stop offset="100%" stop-color="#0B3B1B"/>
  </radialGradient>
  <radialGradient id="t3-jade" cx="32%" cy="26%" r="76%">
    <stop offset="0%" stop-color="#B0FCE0"/>
    <stop offset="40%" stop-color="#2FC997"/>
    <stop offset="82%" stop-color="#117354"/>
    <stop offset="100%" stop-color="#073D2C"/>
  </radialGradient>
  <linearGradient id="t3-cream" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#FFFFFF"/>
    <stop offset="55%" stop-color="#FBE8C8"/>
    <stop offset="100%" stop-color="#C9A272"/>
  </linearGradient>
  <radialGradient id="t3-bamboo" cx="34%" cy="24%" r="76%">
    <stop offset="0%" stop-color="#FFF5C8"/>
    <stop offset="44%" stop-color="#E8B95B"/>
    <stop offset="84%" stop-color="#A66E1E"/>
    <stop offset="100%" stop-color="#5E3808"/>
  </radialGradient>
  <linearGradient id="t3-wood" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#C48150"/>
    <stop offset="55%" stop-color="#7A3E1D"/>
    <stop offset="100%" stop-color="#3A1809"/>
  </linearGradient>
  <radialGradient id="t3-fire" cx="50%" cy="50%" r="55%">
    <stop offset="0%" stop-color="#FFFFFF"/>
    <stop offset="40%" stop-color="#FFE66D"/>
    <stop offset="82%" stop-color="#FF7828"/>
    <stop offset="100%" stop-color="#C6242E"/>
  </radialGradient>
  <linearGradient id="t3-shine" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
    <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
  </linearGradient>
</defs>`;

function ensureTetDefs() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  if (document.getElementById(DEFS_ID)) return;
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.id = DEFS_ID;
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('focusable', 'false');
  el.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:0;height:0;overflow:hidden;pointer-events:none;';
  el.innerHTML = DEFS_SVG;
  document.documentElement.appendChild(el);
}
ensureTetDefs();

const P = {
  // === 5 MÀN HÌNH CHÍNH (SIDEBAR & TABBAR) ===
  // Tổng quan: Bánh Chưng 3D lá dong xanh ngọc & lạt tre vàng 24K
  grid:
    '<ellipse cx="12" cy="21.4" rx="8" ry="1.4" fill="#000" opacity="0.38"/>' +
    '<rect x="3" y="4.5" width="18" height="16.2" rx="3.4" fill="#0B3B1B"/>' +
    '<rect x="3" y="3" width="18" height="16.2" rx="3.4" fill="url(#t3-leaf)" stroke="#9DF08E" stroke-opacity="0.45" stroke-width="0.6"/>' +
    '<path d="M5.5 4.2h13c.8 0 1.4.6 1.4 1.4v3.4c-4.5 1.8-11.3 1.8-15.8 0V5.6c0-.8.6-1.4 1.4-1.4z" fill="url(#t3-shine)" opacity="0.52"/>' +
    '<rect x="3" y="9.8" width="18" height="2.6" fill="url(#t3-gold-v)"/>' +
    '<rect x="10.7" y="3" width="2.6" height="16.2" fill="url(#t3-gold-v)"/>' +
    '<path d="M12 8.2L15 11.1 12 14 9 11.1z" fill="url(#t3-red)" stroke="#FFF6CC" stroke-width="0.7"/>' +
    '<circle cx="12" cy="11.1" r="1.1" fill="#FFFCE6"/>',

  // Booking: Lịch Lốc Tết 3D sơn mài đỏ vàng + hoa mai 3D
  calendar:
    '<ellipse cx="12" cy="21.6" rx="7.6" ry="1.2" fill="#000" opacity="0.36"/>' +
    '<path d="M9.5 4.6a2.5 2.5 0 015 0" fill="none" stroke="url(#t3-gold)" stroke-width="1.8" stroke-linecap="round"/>' +
    '<rect x="4" y="6.8" width="16" height="14.2" rx="2.8" fill="#B28856"/>' +
    '<rect x="4" y="5.4" width="16" height="14.2" rx="2.8" fill="url(#t3-cream)"/>' +
    '<path d="M4 8.2A2.8 2.8 0 016.8 5.4h10.4A2.8 2.8 0 0120 8.2v2.4H4V8.2z" fill="url(#t3-red-v)"/>' +
    '<path d="M5.2 6.2h13.6v2.1H5.2z" fill="url(#t3-shine)" opacity="0.45"/>' +
    '<circle cx="8" cy="8" r="0.9" fill="#FFF8D2"/><circle cx="16" cy="8" r="0.9" fill="#FFF8D2"/>' +
    '<g transform="translate(12,15.1)"><circle cy="-2.1" r="1.5" fill="url(#t3-gold)"/><circle cx="2" cy="-0.6" r="1.5" fill="url(#t3-gold)"/><circle cx="1.2" cy="1.7" r="1.5" fill="url(#t3-gold)"/><circle cx="-1.2" cy="1.7" r="1.5" fill="url(#t3-gold)"/><circle cx="-2" cy="-0.6" r="1.5" fill="url(#t3-gold)"/><circle r="1.1" fill="url(#t3-red)"/></g>',

  // Feedback khách: Đèn Lồng Hội An 3D phát sáng rực rỡ
  chat:
    '<ellipse cx="12" cy="22.4" rx="5.4" ry="1" fill="#000" opacity="0.32"/>' +
    '<rect x="11.2" y="1.4" width="1.6" height="2.8" rx="0.8" fill="url(#t3-gold)"/>' +
    '<rect x="8.2" y="3.8" width="7.6" height="2.2" rx="1.1" fill="url(#t3-gold-v)"/>' +
    '<ellipse cx="12" cy="11.5" rx="7.2" ry="6.2" fill="url(#t3-lantern)" stroke="#FFE173" stroke-opacity="0.45" stroke-width="0.6"/>' +
    '<path d="M9.4 5.7c-1.8 3.2-1.8 8.4 0 11.6M14.6 5.7c1.8 3.2 1.8 8.4 0 11.6M12 5.4v12.2" fill="none" stroke="#FFF3B0" stroke-opacity="0.52" stroke-width="0.9"/>' +
    '<ellipse cx="9.6" cy="8.8" rx="2.4" ry="1.5" transform="rotate(-24 9.6 8.8)" fill="url(#t3-shine)" opacity="0.72"/>' +
    '<rect x="8.6" y="17" width="6.8" height="2.1" rx="1" fill="url(#t3-gold-v)"/>' +
    '<path d="M12 19.1v3.3" stroke="url(#t3-red)" stroke-width="1.9" stroke-linecap="round"/>' +
    '<circle cx="12" cy="21.9" r="1.2" fill="url(#t3-gold)"/>',

  // Thống kê khách: Thỏi Vàng Kim Nguyên Bảo 3D khối dày + Mũi Tên Ngọc & Pháo Hoa
  trend:
    '<ellipse cx="12" cy="21.8" rx="8.4" ry="1.3" fill="#000" opacity="0.4"/>' +
    '<path d="M3.6 17c1.2 3.2 4.3 4.5 8.4 4.5s7.2-1.3 8.4-4.5l-.8-1.4c-1.4 2.4-4.2 3.4-7.6 3.4s-6.2-1-7.6-3.4z" fill="#6B3B05"/>' +
    '<path d="M3.8 16.4c1.1 3 4.1 4.2 8.2 4.2s7.1-1.2 8.2-4.2l-1.9-2.8c-1.5 1.1-3.7 1.7-6.3 1.7s-4.8-.6-6.3-1.7l-1.9 2.8z" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-opacity="0.5" stroke-width="0.5"/>' +
    '<ellipse cx="12" cy="14.2" rx="4.4" ry="2.4" fill="url(#t3-gold-v)" stroke="#FFFCE6" stroke-opacity="0.7" stroke-width="0.6"/>' +
    '<ellipse cx="10.8" cy="13.6" rx="2.1" ry="0.9" fill="url(#t3-shine)" opacity="0.8"/>' +
    '<path d="M4.2 12.6L8.8 8.3l3.1 2.4L17.4 5" fill="none" stroke="#073D2C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,0.8)"/>' +
    '<path d="M4.2 12.6L8.8 8.3l3.1 2.4L17.4 5" fill="none" stroke="url(#t3-jade)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M14.3 4.6h3.9v3.9" fill="none" stroke="#B0FCE0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M18.6 1.6l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="url(#t3-fire)"/>',

  // Cài đặt: Hoa Mai 5 Cánh Vàng 24K 3D đúc nổi + Đồng Xu Cổ Đỏ
  cog:
    '<ellipse cx="12" cy="21.8" rx="7.6" ry="1.3" fill="#000" opacity="0.4"/>' +
    '<g transform="translate(0,1)" opacity="0.55"><circle cx="12" cy="6.2" r="4" fill="#5E3304"/><circle cx="17.6" cy="10.3" r="4" fill="#5E3304"/><circle cx="15.5" cy="16.8" r="4" fill="#5E3304"/><circle cx="8.5" cy="16.8" r="4" fill="#5E3304"/><circle cx="6.4" cy="10.3" r="4" fill="#5E3304"/></g>' +
    '<g><circle cx="12" cy="6.1" r="4" fill="url(#t3-gold)"/><circle cx="17.6" cy="10.2" r="4" fill="url(#t3-gold)"/><circle cx="15.5" cy="16.7" r="4" fill="url(#t3-gold)"/><circle cx="8.5" cy="16.7" r="4" fill="url(#t3-gold)"/><circle cx="6.4" cy="10.2" r="4" fill="url(#t3-gold)"/></g>' +
    '<ellipse cx="11.2" cy="4.9" rx="1.6" ry="1" fill="url(#t3-shine)" opacity="0.75"/>' +
    '<circle cx="12" cy="12" r="4.5" fill="url(#t3-red)" stroke="#FFF8D2" stroke-width="0.9"/>' +
    '<rect x="10.4" y="10.4" width="3.2" height="3.2" rx="0.5" fill="#2A0808" stroke="#FDE078" stroke-width="0.7"/>',
  gear:
    '<ellipse cx="12" cy="21.8" rx="7.6" ry="1.3" fill="#000" opacity="0.4"/>' +
    '<g transform="translate(0,1)" opacity="0.55"><circle cx="12" cy="6.2" r="4" fill="#5E3304"/><circle cx="17.6" cy="10.3" r="4" fill="#5E3304"/><circle cx="15.5" cy="16.8" r="4" fill="#5E3304"/><circle cx="8.5" cy="16.8" r="4" fill="#5E3304"/><circle cx="6.4" cy="10.3" r="4" fill="#5E3304"/></g>' +
    '<g><circle cx="12" cy="6.1" r="4" fill="url(#t3-gold)"/><circle cx="17.6" cy="10.2" r="4" fill="url(#t3-gold)"/><circle cx="15.5" cy="16.7" r="4" fill="url(#t3-gold)"/><circle cx="8.5" cy="16.7" r="4" fill="url(#t3-gold)"/><circle cx="6.4" cy="10.2" r="4" fill="url(#t3-gold)"/></g>' +
    '<ellipse cx="11.2" cy="4.9" rx="1.6" ry="1" fill="url(#t3-shine)" opacity="0.75"/>' +
    '<circle cx="12" cy="12" r="4.5" fill="url(#t3-red)" stroke="#FFF8D2" stroke-width="0.9"/>' +
    '<rect x="10.4" y="10.4" width="3.2" height="3.2" rx="0.5" fill="#2A0808" stroke="#FDE078" stroke-width="0.7"/>',

  // === KPI & TRẠNG THÁI ===
  // Chờ xác nhận: Chuông Kẻng Vàng 24K 3D & Tua Rua Đỏ
  bell:
    '<ellipse cx="12" cy="22" rx="6.4" ry="1.1" fill="#000" opacity="0.36"/>' +
    '<circle cx="12" cy="3.6" r="1.7" fill="url(#t3-gold)"/>' +
    '<path d="M12 4.6c-3.4 0-5.4 2.5-5.6 6.2l-.3 3.2-1.8 2.4h15.4l-1.8-2.4-.3-3.2C17.4 7.1 15.4 4.6 12 4.6z" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-opacity="0.45" stroke-width="0.5"/>' +
    '<path d="M6.4 13.4h11.2v1.8H6.4z" fill="url(#t3-red-v)"/>' +
    '<path d="M9.5 6.4c-1.2 1.2-1.8 3.2-1.9 5.8h1.8c.1-2.2.6-4.2 1.5-5.5z" fill="url(#t3-shine)" opacity="0.72"/>' +
    '<ellipse cx="12" cy="16.4" rx="7.6" ry="1.5" fill="#7D4806"/>' +
    '<circle cx="12" cy="17.8" r="1.9" fill="url(#t3-gold)"/>' +
    '<path d="M12 19.3v2.7" stroke="url(#t3-red)" stroke-width="2" stroke-linecap="round"/>',

  // Khảo sát hài lòng: Đóa Hoa Mai Vàng 3D Rực Rỡ
  star:
    '<ellipse cx="12" cy="21.6" rx="7.2" ry="1.2" fill="#000" opacity="0.34"/>' +
    '<circle cx="12" cy="6.2" r="4.1" fill="url(#t3-gold)"/>' +
    '<circle cx="17.6" cy="10.2" r="4.1" fill="url(#t3-gold)"/>' +
    '<circle cx="15.5" cy="16.8" r="4.1" fill="url(#t3-gold)"/>' +
    '<circle cx="8.5" cy="16.8" r="4.1" fill="url(#t3-gold)"/>' +
    '<circle cx="6.4" cy="10.2" r="4.1" fill="url(#t3-gold)"/>' +
    '<circle cx="11.2" cy="5.4" r="1.5" fill="url(#t3-shine)" opacity="0.7"/>' +
    '<circle cx="12" cy="12" r="3.1" fill="url(#t3-red)" stroke="#FFFCE6" stroke-width="0.7"/>' +
    '<circle cx="12" cy="10.3" r="0.6" fill="#FFFCE6"/><circle cx="13.6" cy="11.5" r="0.6" fill="#FFFCE6"/><circle cx="13" cy="13.4" r="0.6" fill="#FFFCE6"/><circle cx="11" cy="13.4" r="0.6" fill="#FFFCE6"/><circle cx="10.4" cy="11.5" r="0.6" fill="#FFFCE6"/>',

  // Feedback nhân viên: Cuộn Liễn Thư Pháp 3D Sơn Mài Đỏ Vàng
  clipboard:
    '<ellipse cx="12" cy="21.8" rx="7.6" ry="1.1" fill="#000" opacity="0.36"/>' +
    '<rect x="6" y="5.5" width="12" height="13.2" rx="1" fill="url(#t3-red)"/>' +
    '<rect x="7.5" y="7" width="9" height="10.2" rx="0.8" fill="url(#t3-cream)"/>' +
    '<path d="M9.4 9.8h5.2M9.4 12.2h5.2M9.4 14.6h3.4" stroke="#8C0D16" stroke-width="1.3" stroke-linecap="round"/>' +
    '<rect x="3.5" y="3.2" width="17" height="3" rx="1.5" fill="url(#t3-gold-v)" stroke="#FFFCE6" stroke-opacity="0.5" stroke-width="0.5"/>' +
    '<rect x="3.5" y="17.8" width="17" height="3" rx="1.5" fill="url(#t3-gold-v)" stroke="#FFFCE6" stroke-opacity="0.5" stroke-width="0.5"/>' +
    '<circle cx="4.5" cy="4.7" r="1.1" fill="url(#t3-wood)"/><circle cx="19.5" cy="4.7" r="1.1" fill="url(#t3-wood)"/>' +
    '<circle cx="4.5" cy="19.3" r="1.1" fill="url(#t3-wood)"/><circle cx="19.5" cy="19.3" r="1.1" fill="url(#t3-wood)"/>',

  // Đã xác nhận đủ: Đồng Xu Ngọc Bích 3D Viền Vàng Tích Sáng
  checkc:
    '<ellipse cx="12" cy="21.6" rx="7.6" ry="1.2" fill="#000" opacity="0.35"/>' +
    '<circle cx="12" cy="12" r="9.4" fill="url(#t3-gold)"/>' +
    '<circle cx="12" cy="12" r="7.5" fill="url(#t3-jade)"/>' +
    '<path d="M6.4 9.5a6.2 6.2 0 0111.2 0c-3.2 1.8-8 1.8-11.2 0z" fill="url(#t3-shine)" opacity="0.52"/>' +
    '<path d="M8.2 12.2l2.6 2.7 5.2-5.4" fill="none" stroke="#FFFCE6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',

  // Cảnh báo / Quá giờ: Pháo Tết 3D Đỏ Vàng Đang Cháy Ngòi
  alert:
    '<ellipse cx="11" cy="21.4" rx="6.8" ry="1.2" fill="#000" opacity="0.35"/>' +
    '<g transform="rotate(-40 11 13)">' +
    '<rect x="6.5" y="6.8" width="8.6" height="13.4" rx="2.8" fill="url(#t3-red)" stroke="#FF9B8C" stroke-opacity="0.45" stroke-width="0.6"/>' +
    '<rect x="6.5" y="9.4" width="8.6" height="2" fill="url(#t3-gold-v)"/>' +
    '<rect x="6.5" y="15.2" width="8.6" height="2" fill="url(#t3-gold-v)"/>' +
    '<rect x="8.1" y="7.6" width="1.8" height="11.6" rx="0.9" fill="url(#t3-shine)" opacity="0.55"/>' +
    '</g>' +
    '<path d="M14.8 8.8c1.2-1.4 2.4-2.2 3.8-2.6" fill="none" stroke="#E8B95B" stroke-width="1.7" stroke-linecap="round"/>' +
    '<path d="M19 2.4l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="url(#t3-fire)"/>',

  // === HÀNH ĐỘNG & ĐIỀU KHIỂN ===
  // Danh sách: Cuộn Sớ Tre Vàng 3D với 3 hạt ngọc đỏ vàng
  list:
    '<circle cx="4.8" cy="6" r="2.1" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/>' +
    '<circle cx="4.8" cy="12" r="2.1" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-width="0.6"/>' +
    '<circle cx="4.8" cy="18" r="2.1" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/>' +
    '<rect x="9" y="4.8" width="12" height="2.6" rx="1.3" fill="url(#t3-gold-v)"/>' +
    '<rect x="9" y="10.7" width="12" height="2.6" rx="1.3" fill="url(#t3-cream)"/>' +
    '<rect x="9" y="16.7" width="9.5" height="2.6" rx="1.3" fill="url(#t3-gold-v)"/>',

  // Thẻ 3D: Xấp Phong Bao Lì Xì Đỏ Vàng 3D
  cards:
    '<rect x="9" y="4.2" width="11.5" height="15.5" rx="2.2" transform="rotate(8 14.7 12)" fill="url(#t3-gold-v)"/>' +
    '<rect x="3.5" y="4" width="12.6" height="16.6" rx="2.4" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.8"/>' +
    '<path d="M3.5 7.4Q9.8 11.4 16.1 7.4" fill="none" stroke="#FFF6CC" stroke-width="1.2"/>' +
    '<path d="M4.5 5h10.6v3.2c-3.5 1.8-7.1 1.8-10.6 0V5z" fill="url(#t3-shine)" opacity="0.38"/>' +
    '<circle cx="9.8" cy="10.8" r="2.3" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-width="0.5"/>' +
    '<rect x="9" y="10" width="1.6" height="1.6" rx="0.2" fill="#8C0D16"/>',

  // Tìm kiếm: Kính Lúp Đồng Xu Cổ Vàng 3D
  search:
    '<path d="M15.4 15.4l5.4 5.4" stroke="url(#t3-red)" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M15.4 15.4l5.4 5.4" stroke="url(#t3-gold)" stroke-width="1.2" stroke-linecap="round"/>' +
    '<circle cx="10.4" cy="10.4" r="7.4" fill="url(#t3-gold)"/>' +
    '<circle cx="10.4" cy="10.4" r="5.2" fill="url(#t3-jade)" opacity="0.88"/>' +
    '<ellipse cx="8.8" cy="8.4" rx="2.2" ry="1.3" transform="rotate(-30 8.8 8.4)" fill="url(#t3-shine)" opacity="0.85"/>' +
    '<rect x="9.1" y="9.1" width="2.6" height="2.6" rx="0.4" fill="none" stroke="#FFFCE6" stroke-width="1"/>',

  // Thêm mới / FAB: Pháo Hoa Vàng 24K Dấu Cộng 3D
  plus:
    '<rect x="10.1" y="3.5" width="3.8" height="17" rx="1.9" fill="url(#t3-gold-v)" stroke="#FFFCE6" stroke-opacity="0.55" stroke-width="0.5"/>' +
    '<rect x="3.5" y="10.1" width="17" height="3.8" rx="1.9" fill="url(#t3-gold-v)" stroke="#FFFCE6" stroke-opacity="0.55" stroke-width="0.5"/>' +
    '<path d="M12 9.4L14.6 12 12 14.6 9.4 12z" fill="url(#t3-red)" stroke="#FFFCE6" stroke-width="0.6"/>' +
    '<circle cx="6.2" cy="6.2" r="1.2" fill="url(#t3-fire)"/><circle cx="17.8" cy="6.2" r="1.2" fill="url(#t3-fire)"/><circle cx="6.2" cy="17.8" r="1.2" fill="url(#t3-fire)"/><circle cx="17.8" cy="17.8" r="1.2" fill="url(#t3-fire)"/>',

  // Sửa thông tin: Bút Lông Thư Pháp 3D Tre Vàng & Cổ Đỏ
  pencil:
    '<path d="M17.8 2.8l3.4 3.4-9.8 9.8-3.4-3.4z" fill="url(#t3-bamboo)" stroke="#FFFCE6" stroke-opacity="0.45" stroke-width="0.5"/>' +
    '<path d="M14.2 6.4l3.4 3.4-1.7 1.7-3.4-3.4z" fill="url(#t3-red)"/>' +
    '<path d="M8 12.6l3.4 3.4-5.6 2.8c-.9.4-1.7-.4-1.3-1.3z" fill="url(#t3-wood)"/>' +
    '<circle cx="4.5" cy="19.5" r="1.2" fill="url(#t3-gold)"/>',

  // Hủy / Xóa: Lư Hương Sơn Mài Đỏ Vàng 3D
  trash:
    '<ellipse cx="12" cy="21.6" rx="6.6" ry="1.1" fill="#000" opacity="0.36"/>' +
    '<circle cx="12" cy="4.2" r="1.6" fill="url(#t3-gold)"/>' +
    '<path d="M5 7.6c1.2-2.2 3.8-3.1 7-3.1s5.8.9 7 3.1H5z" fill="url(#t3-gold-v)"/>' +
    '<path d="M6 8.2h12l-1.1 10.6a2.4 2.4 0 01-2.4 2.1h-5a2.4 2.4 0 01-2.4-2.1L6 8.2z" fill="url(#t3-red)" stroke="#FDE078" stroke-opacity="0.5" stroke-width="0.6"/>' +
    '<rect x="7.8" y="9.4" width="1.8" height="9.4" rx="0.9" fill="url(#t3-shine)" opacity="0.48"/>' +
    '<path d="M10.4 11.4v6.2M13.6 11.4v6.2" stroke="url(#t3-gold)" stroke-width="1.4" stroke-linecap="round"/>',

  // Không đến: Khách Đội Nón Lá 3D Vàng Tre + Nút X Đỏ
  userx:
    '<path d="M4.2 19.8c.7-3.8 2.9-5.4 5.4-5.4s4.7 1.6 5.4 5.4H4.2z" fill="url(#t3-red)"/>' +
    '<circle cx="9.6" cy="11.6" r="2.5" fill="url(#t3-cream)"/>' +
    '<path d="M2.2 10.2L9.6 3.8 17 10.2c-4.8 1.3-10 1.3-14.8 0z" fill="url(#t3-bamboo)" stroke="#FFFCE6" stroke-opacity="0.55" stroke-width="0.5"/>' +
    '<circle cx="18.2" cy="16.2" r="4.4" fill="url(#t3-red)" stroke="#FFF6CC" stroke-width="0.8"/>' +
    '<path d="M16.5 14.5l3.4 3.4M19.9 14.5l-3.4 3.4" stroke="#FFFCE6" stroke-width="1.7" stroke-linecap="round"/>',

  // SĐT: Ống Nghe Vàng 24K 3D + Tia Pháo Hoa
  call:
    '<path d="M5.4 3.8h3.7l1.8 4.4-2.3 1.5a10.4 10.4 0 005.7 5.7l1.5-2.3 4.4 1.8v3.7a2.1 2.1 0 01-2.2 2.1A15.4 15.4 0 013.3 6a2.1 2.1 0 012.1-2.2z" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-opacity="0.5" stroke-width="0.5"/>' +
    '<path d="M17 3.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="url(#t3-fire)"/>' +
    '<circle cx="20.4" cy="9.6" r="1.2" fill="url(#t3-gold)"/>',

  // Đã đến / Hoàn tất: Dấu Tích 3D Nổi Vàng Kem + Hạt Hoa Mai
  check:
    '<path d="M4.2 12.8l4.9 4.9L19.8 6.4" fill="none" stroke="#4A040A" stroke-opacity="0.35" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,1)"/>' +
    '<path d="M4.2 12.8l4.9 4.9L19.8 6.4" fill="none" stroke="url(#t3-cream)" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="19.5" cy="17" r="1.6" fill="url(#t3-gold)"/>',

  // Đóng / Xóa lọc: Nút Thắt Cát Tường 3D Đỏ Vàng
  x:
    '<path d="M6.2 6.2l11.6 11.6M17.8 6.2L6.2 17.8" stroke="url(#t3-gold)" stroke-width="2.8" stroke-linecap="round"/>' +
    '<path d="M12 8.8L15.2 12 12 15.2 8.8 12z" fill="url(#t3-red)" stroke="#FFFCE6" stroke-width="0.7"/>',

  // Tải lại / Hoàn tác: Vòng Mây Cát Tường Vàng 24K 3D
  undo:
    '<path d="M9.2 13L4.2 8.5 9.2 4M4.8 8.5h9a5.4 5.4 0 010 10.8H9.2" fill="none" stroke="url(#t3-gold)" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="9.2" cy="19.3" r="1.5" fill="url(#t3-red)" stroke="#FFFCE6" stroke-width="0.5"/>',

  // Xuất / Nhập Excel: Đèn Trời 3D Bay Lên
  upload:
    '<path d="M7.2 12.6l1.7-8.4h6.2l1.7 8.4-2.4 2.5H9.6l-2.4-2.5z" fill="url(#t3-lantern)" stroke="#FFF8D2" stroke-opacity="0.55" stroke-width="0.6"/>' +
    '<path d="M12 4.2v10.9" stroke="#FFF3B0" stroke-opacity="0.55" stroke-width="0.8"/>' +
    '<path d="M12 15.4v5.6M9.2 18.2L12 15.4l2.8 2.8" fill="none" stroke="url(#t3-gold)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',

  // Đổi mật khẩu: Chìa Khóa Cổ Đồng Xu 24K 3D
  key:
    '<path d="M10.5 13.5l8.8-8.8 2 2-1.6 1.6 1.5 1.5-1.6 1.6-1.5-1.5-5.6 5.6z" fill="url(#t3-gold-v)"/>' +
    '<circle cx="8" cy="15.8" r="5" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-opacity="0.5" stroke-width="0.6"/>' +
    '<rect x="6.5" y="14.3" width="3" height="3" rx="0.5" fill="#4A040A" stroke="#FDE078" stroke-width="0.6"/>',

  // Đăng xuất: Cổng Đình Nguyệt Môn Sơn Mài Đỏ Vàng 3D
  logout:
    '<path d="M2.5 9.2Q7.5 4.2 13 6.2v2.2Q7.8 6.8 3.6 10.6z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.6"/>' +
    '<path d="M4.8 9.2h6.8v11.2H4.8z" fill="url(#t3-wood)" stroke="#FDE078" stroke-opacity="0.45" stroke-width="0.5"/>' +
    '<path d="M15.4 16.8L20.8 12l-5.4-4.8M20.2 12H10" fill="none" stroke="url(#t3-gold)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',

  // === BỘ ICON 3D PHỤ TRỢ ĐỒNG BỘ PHONG CÁCH TẾT ===
  chart:
    '<rect x="4.5" y="12.5" width="3.8" height="7.5" rx="1.2" fill="url(#t3-red)"/><rect x="10.1" y="7.5" width="3.8" height="12.5" rx="1.2" fill="url(#t3-gold)"/><rect x="15.7" y="10" width="3.8" height="10" rx="1.2" fill="url(#t3-jade)"/><rect x="3" y="19.5" width="18" height="1.8" rx="0.9" fill="url(#t3-gold-v)"/>',
  receipt:
    '<rect x="5" y="3.5" width="14" height="17" rx="2.4" fill="url(#t3-cream)"/><path d="M5 6.2A2.4 2.4 0 017.4 3.5h9.2A2.4 2.4 0 0119 6.2v2.3H5V6.2z" fill="url(#t3-red)"/><path d="M8.5 12h7M8.5 15.5h5" stroke="#8C0D16" stroke-width="1.5" stroke-linecap="round"/>',
  box:
    '<rect x="3.8" y="7.5" width="16.4" height="13" rx="2.6" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><rect x="10.6" y="7.5" width="2.8" height="13" fill="url(#t3-gold)"/><rect x="3.8" y="12.4" width="16.4" height="2.6" fill="url(#t3-gold)"/><path d="M12 7.5c-2.6-3.2-5.4-1.2-3.5 0M12 7.5c2.6-3.2 5.4-1.2 3.5 0" fill="none" stroke="url(#t3-gold)" stroke-width="2" stroke-linecap="round"/>',
  meat:
    '<path d="M12 3c2 4 6 5.5 6 10.2a6 6 0 01-12 0c0-2.5 1.2-4.2 2.4-5.2 0 2.2 1.2 3.4 2.2 3.4 0-3.8-1-6 1.4-8.4z" fill="url(#t3-fire)"/><rect x="5" y="19.2" width="14" height="2" rx="1" fill="url(#t3-gold)"/>',
  inbox:
    '<path d="M4 13l2-6h12l2 6v5.2a2.2 2.2 0 01-2.2 2.2H6.2A2.2 2.2 0 014 18.2V13z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.6"/><path d="M12 3.5v8.5M9 9.2l3 3 3-3" fill="none" stroke="url(#t3-gold)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  store:
    '<path d="M2.5 10.5Q12 3.5 21.5 10.5L19.5 11.5H4.5z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><rect x="5.2" y="11" width="13.6" height="9.5" rx="1.2" fill="url(#t3-cream)"/><rect x="9.5" y="14" width="5" height="6.5" rx="1" fill="url(#t3-wood)"/>',
  wallet:
    '<rect x="4.5" y="3" width="15" height="18" rx="2.8" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.8"/><path d="M4.5 8.5Q12 12.8 19.5 8.5" fill="none" stroke="#FFFCE6" stroke-width="1.3"/><circle cx="12" cy="12" r="2.6" fill="url(#t3-gold)"/>',
  contact:
    '<path d="M4.8 20.5c1-3.4 3.2-5 7.2-5s6.2 1.6 7.2 5H4.8z" fill="url(#t3-red)"/><circle cx="12" cy="12.5" r="2.6" fill="url(#t3-cream)"/><path d="M3.5 10.5L12 4l8.5 6.5c-5.4 1.4-11.6 1.4-17 0z" fill="url(#t3-bamboo)"/>',
  truck:
    '<rect x="2.5" y="6.8" width="11.5" height="9.4" rx="2" fill="url(#t3-red)"/><path d="M14 9.8h4.2l3.3 3.6v2.8H14z" fill="url(#t3-gold)"/><circle cx="7" cy="17.5" r="2.3" fill="url(#t3-wood)" stroke="#FDE078" stroke-width="0.7"/><circle cx="17.5" cy="17.5" r="2.3" fill="url(#t3-wood)" stroke="#FDE078" stroke-width="0.7"/>',
  tag:
    '<rect x="11.2" y="2.2" width="1.6" height="3" rx="0.8" fill="url(#t3-gold)"/><path d="M6.8 5.2h10.4l1.4 12L12 21.5l-6.6-4.3 1.4-12z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.8"/><circle cx="12" cy="12" r="2.4" fill="url(#t3-gold)"/>',
  phone:
    '<rect x="6" y="2.5" width="12" height="19" rx="3" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.8"/><rect x="7.8" y="5" width="8.4" height="11.5" rx="1" fill="url(#t3-cream)"/><circle cx="12" cy="18.8" r="1.1" fill="url(#t3-gold)"/>',
  users:
    '<path d="M3.2 20c.7-3.4 2.6-5 5.6-5s4.9 1.6 5.6 5H3.2z" fill="url(#t3-red)"/><circle cx="8.8" cy="11.8" r="2.3" fill="url(#t3-cream)"/><path d="M2.2 10L8.8 4.4 15.4 10c-4.2 1.1-9 1.1-13.2 0z" fill="url(#t3-bamboo)"/><path d="M15.2 14.6c2.4.5 4.2 2 4.8 5.4h-4.8z" fill="url(#t3-gold)"/>',
  home:
    '<path d="M2.2 11Q12 3.2 21.8 11L19.5 12H4.5z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.8"/><rect x="5.5" y="11" width="13" height="9.5" rx="1.2" fill="url(#t3-cream)"/><rect x="9.8" y="14.2" width="4.4" height="6.3" rx="0.8" fill="url(#t3-red)"/>',
  cart:
    '<path d="M4 10.8h16l-2 7.8a2.2 2.2 0 01-2.1 1.6H8.1A2.2 2.2 0 016 18.6l-2-7.8z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><path d="M7.5 10.8c.8-4 2.6-6 4.5-6s3.7 2 4.5 6" fill="none" stroke="url(#t3-gold)" stroke-width="2.1"/>',
  user:
    '<path d="M5 20.5c1-3.6 3.4-5.2 7-5.2s6 1.6 7 5.2H5z" fill="url(#t3-red)"/><circle cx="12" cy="12.2" r="2.6" fill="url(#t3-cream)"/><path d="M3.5 10.2L12 3.8l8.5 6.4c-5.4 1.4-11.6 1.4-17 0z" fill="url(#t3-bamboo)"/>',
  menu:
    '<rect x="3.5" y="5" width="17" height="2.6" rx="1.3" fill="url(#t3-gold)"/><rect x="3.5" y="10.7" width="17" height="2.6" rx="1.3" fill="url(#t3-red)"/><rect x="3.5" y="16.4" width="17" height="2.6" rx="1.3" fill="url(#t3-gold)"/>',
  camera:
    '<path d="M4 8.5h3.2l1.8-3h6l1.8 3H20a1.5 1.5 0 011.5 1.5v9.5A1.5 1.5 0 0120 21H4a1.5 1.5 0 01-1.5-1.5V10A1.5 1.5 0 014 8.5z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><circle cx="12" cy="14.5" r="3.6" fill="url(#t3-gold)"/><circle cx="12" cy="14.5" r="1.8" fill="url(#t3-jade)"/>',
  torch:
    '<rect x="11" y="2" width="2" height="2.5" rx="1" fill="url(#t3-gold)"/><path d="M8.5 4.8h7l1.6 6.8-1.6 6h-7L6.9 11.6z" fill="url(#t3-lantern)"/><rect x="10.8" y="17.6" width="2.4" height="4.4" rx="1.2" fill="url(#t3-gold)"/>',
  printer:
    '<rect x="7" y="3.5" width="10" height="5.5" rx="1.2" fill="url(#t3-cream)"/><rect x="3.5" y="8.5" width="17" height="8.5" rx="2.2" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.6"/><rect x="7" y="14" width="10" height="6.5" rx="1" fill="url(#t3-cream)"/>',
  cash:
    '<path d="M3.5 14c1.2 3.8 4.4 5.5 8.5 5.5s7.3-1.7 8.5-5.5l-2.2-3.6c-1.8 1.2-4 2-6.3 2s-4.5-.8-6.3-2L3.5 14z" fill="url(#t3-gold)"/><ellipse cx="12" cy="10.8" rx="4.8" ry="2.6" fill="url(#t3-gold-v)" stroke="#FFFCE6" stroke-width="0.6"/>',
  save:
    '<rect x="4.5" y="3.5" width="15" height="17" rx="2.4" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><rect x="8" y="3.5" width="8" height="5.2" rx="0.8" fill="url(#t3-cream)"/><circle cx="12" cy="14.2" r="2.6" fill="url(#t3-gold)"/>',
  broom:
    '<path d="M14.5 3.5l6 6-7 7-6-6z" fill="url(#t3-bamboo)"/><path d="M12.5 11.5l-8 8 1.4 2.2 3.6-1 6-6.2z" fill="url(#t3-wood)"/>',
  book:
    '<rect x="6" y="5.5" width="12" height="13" fill="url(#t3-cream)"/><rect x="3.5" y="3.5" width="17" height="2.8" rx="1.4" fill="url(#t3-gold)"/><rect x="3.5" y="17.7" width="17" height="2.8" rx="1.4" fill="url(#t3-gold)"/><path d="M9.5 10h5M9.5 13.5h4" stroke="#8C0D16" stroke-width="1.4" stroke-linecap="round"/>',
  pin:
    '<path d="M12 21.5s-6.8-6-6.8-10.8a6.8 6.8 0 0113.6 0C18.8 15.5 12 21.5 12 21.5z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><circle cx="12" cy="10.4" r="2.6" fill="url(#t3-gold)"/>',
  flame:
    '<path d="M12 2.5c2.2 4.2 6.2 5.8 6.2 11a6.2 6.2 0 01-12.4 0c0-2.6 1.3-4.3 2.5-5.5 0 2.2 1.2 3.5 2.3 3.5 0-4-1.1-6.4 1.4-9z" fill="url(#t3-fire)"/>',
  drink:
    '<path d="M6.5 8.5h11l-1.5 9.5a3 3 0 01-3 2.5h-2a3 3 0 01-3-2.5L6.5 8.5z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><path d="M5.2 8.5h13.6" stroke="url(#t3-gold)" stroke-width="2" stroke-linecap="round"/><path d="M10 5.2c0-1.4 1-2.2 1-2.2M14 5.2c0-1.4 1-2.2 1-2.2" fill="none" stroke="#FFFCE6" stroke-width="1.4" stroke-linecap="round"/>',
  fish:
    '<path d="M3 12c3.2-5 9.2-6 13-3l5-2v10l-5-2c-3.8 3-9.8 2-13-3z" fill="url(#t3-fire)" stroke="#FFF8D2" stroke-width="0.6"/><circle cx="8" cy="11.2" r="1.1" fill="#FFFCE6"/>',
  leaf:
    '<path d="M5 19.5c0-9.2 5.2-14.5 15-14.5 0 10-5.2 15-14.5 15z" fill="url(#t3-leaf)" stroke="#9DF08E" stroke-width="0.6"/><path d="M5 19.5l9-9" stroke="#FFFCE6" stroke-width="1.4" stroke-linecap="round"/>',
  can:
    '<path d="M6 6.5v11.2c0 1.5 2.7 2.8 6 2.8s6-1.3 6-2.8V6.5z" fill="url(#t3-red)"/><ellipse cx="12" cy="6.5" rx="6" ry="2.5" fill="url(#t3-gold)"/>',
  bowl:
    '<path d="M3.5 12h17a8.5 8.5 0 01-17 0z" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.7"/><path d="M8.5 12l2-7.8M13.5 12l2.6-7.8" stroke="url(#t3-gold)" stroke-width="1.8" stroke-linecap="round"/>',
  ice:
    '<rect x="4" y="4" width="16" height="16" rx="4" fill="url(#t3-jade)" stroke="#B0FCE0" stroke-width="0.7"/><path d="M8.5 9l2 2M13.5 13.5l2 2" stroke="#FFFCE6" stroke-width="1.8" stroke-linecap="round"/>',
  utensils:
    '<path d="M6 20L10.5 4M11.5 20L14.5 4" stroke="url(#t3-gold)" stroke-width="2" stroke-linecap="round"/><path d="M16 13h5a3.5 3.5 0 01-7 0h2z" fill="url(#t3-red)"/>',
  up: '<path d="M6 15l6-6 6 6" fill="none" stroke="url(#t3-gold)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  down: '<path d="M6 9l6 6 6-6" fill="none" stroke="url(#t3-gold)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="url(#t3-gold)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  clock:
    '<circle cx="12" cy="12" r="9.2" fill="url(#t3-gold)"/><circle cx="12" cy="12" r="7.2" fill="url(#t3-red)"/><path d="M12 7.2V12l3.2 2" fill="none" stroke="#FFFCE6" stroke-width="2" stroke-linecap="round"/>',
  table:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="2.6" fill="url(#t3-red)" stroke="#FDE078" stroke-width="0.8"/><path d="M3.5 10h17M3.5 15h17M9.5 10v9.5" stroke="#FFF6CC" stroke-width="1.2"/>',
  qr:
    '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2" fill="url(#t3-gold)"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2" fill="url(#t3-gold)"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2" fill="url(#t3-gold)"/><rect x="14.5" y="14.5" width="5.5" height="5.5" rx="1" fill="url(#t3-red)"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" fill="url(#t3-gold)" stroke="#FFFCE6" stroke-width="0.6"/>',
  hand: '<path d="M8 12V5a1.5 1.5 0 013 0v6M11 11V3.5a1.5 1.5 0 013 0V11M14 11V5.5a1.5 1.5 0 013 0V14c0 4-2 7-6 7-3 0-4.5-2-6-5l-1.5-3a1.5 1.5 0 012.5-1.5L8 14" fill="url(#t3-cream)" stroke="#D99422" stroke-width="0.9"/>',
};

// emoji → tên icon
const EMO = {
  '📊': 'chart', '🧾': 'receipt', '📦': 'box', '🥩': 'meat', '📥': 'inbox', '🏬': 'store', '💰': 'wallet', '🤝': 'contact', '🚚': 'truck',
  '🏷': 'tag', '📱': 'phone', '📤': 'upload', '👥': 'users', '🔔': 'bell', '🏠': 'home', '🛒': 'cart', '📋': 'clipboard', '👤': 'user', '☰': 'menu',
  '🔑': 'key', '⚠': 'alert', '🗑': 'trash', '✓': 'check', '✅': 'checkc', '✕': 'x', '📷': 'camera', '🔦': 'torch', '🖨': 'printer', '💵': 'cash',
  '↩': 'undo', '✏': 'pencil', '📞': 'call', '💾': 'save', '🧹': 'broom', '📜': 'book', '📖': 'book', '📘': 'book', '📍': 'pin', '🔥': 'flame',
  '🥤': 'drink', '🦐': 'fish', '🥬': 'leaf', '🥫': 'can', '🍜': 'bowl', '🧊': 'ice', '🍽': 'utensils', '▲': 'up', '▼': 'down', '→': 'arrow',
};
const RE = new RegExp(`(${Object.keys(EMO).join('|')})️?`, 'gu');

const svg = n => {
  ensureTetDefs();
  return `<svg class="i i-3d" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n] || P.box}</svg>`;
};
export const ic = n => svg(n);
export const gi = (n, cls = '') => `<span class="gi ${cls}" aria-hidden="true">${svg(n)}</span>`;
const PLAIN = new Set(['arrow', 'up', 'down', 'check', 'x']);

const SKIP = 'script, style, textarea, option, title, #bill, [data-noicon], .gi, svg';
function convert(node) {
  const t = node.nodeValue; RE.lastIndex = 0;
  if (!t || !RE.test(t) || node.parentElement?.closest(SKIP)) return;
  RE.lastIndex = 0;
  const frag = document.createDocumentFragment(); let last = 0, m;
  while ((m = RE.exec(t))) {
    if (m.index > last) frag.append(t.slice(last, m.index));
    const n = EMO[m[1]], box = document.createElement('span');
    box.className = PLAIN.has(n) ? 'ip' : 'gi'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = svg(n);
    frag.append(box); last = m.index + m[0].length;
  }
  if (last < t.length) frag.append(t.slice(last));
  node.replaceWith(frag);
}
export function glassify(root = document.body) {
  ensureTetDefs();
  if (!root) return;
  if (root.nodeType === 3) return convert(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach(convert);
}

let queued = false;
const run = () => { ensureTetDefs(); glassify(); new MutationObserver(ms => {
  if (queued) return; queued = true;
  queueMicrotask(() => { queued = false; ensureTetDefs(); for (const m of ms) for (const n of m.addedNodes) glassify(n); for (const m of ms) if (m.type === 'characterData') glassify(m.target); });
}).observe(document.body, { childList: true, subtree: true, characterData: true }); };
if (document.body) run(); else addEventListener('DOMContentLoaded', run);
