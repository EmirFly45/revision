-- À coller une seule fois dans Supabase > SQL Editor > New query > Run.
-- Le script peut être relancé sans perdre de données.

create table if not exists public.records (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null,
  kind       text        not null,
  data       jsonb       not null default '{}'::jsonb,
  updated_at bigint      not null,               -- heure du téléphone (ms) : la version la plus récente gagne
  deleted    boolean     not null default false,
  synced_at  timestamptz not null default clock_timestamp(), -- heure du serveur : sert de repère de lecture
  primary key (user_id, id)
);

create index if not exists records_pull on public.records (user_id, synced_at, id);

-- Une modification plus ancienne ne remplace jamais une plus récente.
create or replace function public.records_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.updated_at <= old.updated_at then
    return null;
  end if;
  new.synced_at := clock_timestamp();
  return new;
end $$;

drop trigger if exists records_guard on public.records;
create trigger records_guard before insert or update on public.records
  for each row execute function public.records_guard();

-- Seul le compte familial connecté voit et modifie ses propres lignes.
alter table public.records enable row level security;
revoke all on public.records from anon;
grant select, insert, update on public.records to authenticated;

drop policy if exists "famille: lire" on public.records;
drop policy if exists "famille: ajouter" on public.records;
drop policy if exists "famille: modifier" on public.records;
create policy "famille: lire" on public.records for select to authenticated
  using (user_id = (select auth.uid()));
create policy "famille: ajouter" on public.records for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "famille: modifier" on public.records for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Espace de stockage privé pour les PDF (50 Mo maximum par fichier).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cours', 'cours', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false;

drop policy if exists "cours: lire" on storage.objects;
drop policy if exists "cours: ajouter" on storage.objects;
drop policy if exists "cours: remplacer" on storage.objects;
create policy "cours: lire" on storage.objects for select to authenticated
  using (bucket_id = 'cours' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cours: ajouter" on storage.objects for insert to authenticated
  with check (bucket_id = 'cours' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cours: remplacer" on storage.objects for update to authenticated
  using (bucket_id = 'cours' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'cours' and (storage.foldername(name))[1] = (select auth.uid())::text);
