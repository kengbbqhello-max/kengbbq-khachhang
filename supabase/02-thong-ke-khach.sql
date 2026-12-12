-- QL Khách Hàng: Thống kê khách chuyển từ QL Nhân Sự sang đây. Chạy MỘT lần trên Supabase SQL Editor (chạy lại không nhân đôi, không đụng bảng cũ).
create table if not exists kh_cust_stats (branch_id integer not null, date text not null, revenue bigint, tables_n integer, guests integer, gender text not null default '', crowd text not null default '', created_by integer, created_at text not null, primary key (branch_id, date));
alter table public.kh_cust_stats enable row level security;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on public.kh_cust_stats from anon, authenticated; end if;
  if to_regclass('public.nv_cust_stats') is not null then
    insert into kh_cust_stats (branch_id, date, revenue, tables_n, guests, gender, crowd, created_at)
      select branch_id, date, revenue, tables_n, guests, gender, crowd, created_at from nv_cust_stats on conflict do nothing;
  end if;
end $$;
