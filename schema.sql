-- Supabase > SQL Editor'de bir kez çalıştırın.
create table categories(slug text primary key,name text not null,sort int default 0);
insert into categories values('son-dakika','Son Dakika',1),('cete-haberleri','Çete Haberleri',2),('suc-dunyasi','Suç Dünyası',3),('sokak-gundemi','Sokak Gündemi',4),('dunya','Dünya',5),('thebaronlar','TheBaronlar',6);
create table posts(
 id uuid primary key default gen_random_uuid(), slug text unique not null,
 title text not null, summary text, body text,
 category text references categories(slug) on update cascade,
 cover_url text, images text[] default '{}', source text,
 status text not null default 'draft' check(status in('draft','published')),
 featured boolean default false,
 published_at timestamptz default now(), updated_at timestamptz default now());
create table admins(user_id uuid primary key references auth.users on delete cascade);
create function is_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from admins where user_id=auth.uid())$$;
alter table categories enable row level security;
alter table posts enable row level security;
alter table admins enable row level security;
create policy "oku" on categories for select using(true);
create policy "yaz" on categories for all using(is_admin()) with check(is_admin());
create policy "oku" on posts for select using((status='published' and published_at<=now()) or is_admin());
create policy "yaz" on posts for all using(is_admin()) with check(is_admin());
create policy "kendi" on admins for select using(user_id=auth.uid());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('news','news',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "gor" on storage.objects for select using(bucket_id='news');
create policy "yukle" on storage.objects for insert with check(bucket_id='news' and is_admin());
create policy "degistir" on storage.objects for update using(bucket_id='news' and is_admin());
create policy "sil" on storage.objects for delete using(bucket_id='news' and is_admin());
