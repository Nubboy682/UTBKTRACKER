# Aktifkan Login Lintas Device (Supabase, gratis)

1. Buat akun di https://supabase.com → **New project** (catat password database, region Singapore disarankan).
2. **Authentication → Providers → Email**: matikan **"Confirm email"** (agar username bisa langsung login tanpa verifikasi email). Simpan.
3. **SQL Editor → New query**, jalankan seluruh SQL ini:

```sql
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

create policy "own data select" on public.user_data for select using (auth.uid() = user_id);
create policy "own data insert" on public.user_data for insert with check (auth.uid() = user_id);
create policy "own data update" on public.user_data for update using (auth.uid() = user_id);
create policy "own data delete" on public.user_data for delete using (auth.uid() = user_id);

-- Dipakai fitur "Hapus Akun"
create or replace function public.delete_user()
returns void
language sql
security definer
set search_path = public, auth
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_user() from public, anon;
grant execute on function public.delete_user() to authenticated;
```

4. **Project Settings → API**: salin **Project URL** dan **anon public key**.
5. Isi `js/config.js`:

```js
window.UTBK_CONFIG = {
  SUPABASE_URL: 'https://xxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJ...',
};
```

6. Upload ulang ke GitHub Pages. Selesai: daftar/login dari device mana pun, data tersinkron otomatis.

Catatan: anon key memang aman dipublikasikan karena akses data dibatasi Row Level Security (setiap user hanya bisa membaca/menulis datanya sendiri). Jangan pernah memasang `service_role` key di sini.
