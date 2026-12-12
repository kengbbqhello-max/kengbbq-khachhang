// TỰ SINH từ demo-data.js (async). Chỉ dùng cho demo trên máy.
// Dữ liệu mẫu cho `npm run demo`: chi nhánh giống demo của hub, tài khoản mẫu và booking vài ngày quanh hôm nay.
// Hai chi nhánh demo được nối với 2 chi nhánh thật trong Google Sheet khảo sát (để thấy số liệu khảo sát thật).
export async function seedDemo({ run, hashPw, addDays, today }) {
  await run("insert into kh_branches (id, name, address, sheet_name) values (1, 'Kẻng BBQ Quận 1', '12 Lê Lợi, Quận 1', 'Kẻng Hòa Hưng'), (2, 'Kẻng BBQ Quận 3', '88 Võ Văn Tần, Quận 3', 'Kẻng Xô Viết')");
  const pw = await hashPw('demo1234');
  for (const [u, n, r, b] of [['ql1', 'Phạm Quản Lý Q1', 'quanly', 1], ['ql2', 'Hoàng Quản Lý Q3', 'quanly', 2], ['cskh', 'Mai CSKH', 'cskh', null], ['lead', 'Trần Lead Q1', 'lead', 1]]) await run('insert into kh_users (username, name, role, pass, branch_id) values (?,?,?,?,?)', u, n, r, pw, b);
  for (const b of [1, 2]) for (let d = 1; d <= 30; d++) { const t = 25 + (d * 7 + b * 3) % 20; await run("insert into kh_cust_stats (branch_id, date, revenue, tables_n, guests, gender, crowd, created_at) values (?,?,?,?,?,?,?,?)", b, addDays(today, -d), t * 480000, t, t * 3 + d % 9, 'Nam nữ cân bằng', d % 3 ? 'Nhân viên văn phòng' : 'HSSV', new Date().toISOString()); }
  const names = ['Anh Tuấn', 'Chị Lan', 'Bạn Minh', 'Anh Hùng', 'Chị Thảo', 'Công ty ABC', 'Anh Nam', 'Chị Hoa'], times = ['11:30', '12:00', '18:00', '18:30', '19:00', '19:30', '20:00'];
  let k = 0;
  for (const b of [1, 2]) for (let d = -3; d <= 6; d++) for (let i = 0; i < 2 + (d + b) % 3; i++, k++) {
    const past = d < 0, st = past ? (k % 7 === 0 ? 'khongden' : k % 11 === 0 ? 'huy' : 'daden') : (d === 0 && k % 2 ? 'xacnhan' : k % 5 === 0 ? 'xacnhan' : 'moi');
    await run('insert into kh_bookings (branch_id, date, time, name, phone, guests, note, status, created_at) values (?,?,?,?,?,?,?,?,?)', b, addDays(today, d), times[k % times.length], names[k % names.length], '09' + String(10000000 + k * 7919).slice(0, 8), 2 + k % 9, k % 4 === 0 ? 'Sinh nhật, cần bánh kem' : '', st, new Date().toISOString());
  }
}
