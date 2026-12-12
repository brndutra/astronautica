-- Astronáutica 2 (v2/): estado próprio, separado do da versão original (vertice_estado).
-- Mesmo projeto e mesmo login; uma linha por usuário, legível e gravável só pelo próprio dono.
-- ts = relógio da versão gravada (milissegundos, definido pelo aparelho); a v2 grava com
-- "update ... where ts = <versão que ela conhecia>", para não sobrescrever o que outro aparelho enviou no meio.
create table if not exists public.astro2_estado (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  dados      jsonb not null,
  ts         bigint not null,
  atualizado timestamptz not null default now()
);

alter table public.astro2_estado enable row level security;

create policy "astro2: dono lê" on public.astro2_estado
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "astro2: dono cria" on public.astro2_estado
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "astro2: dono atualiza" on public.astro2_estado
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.astro2_estado from anon;
grant select, insert, update on public.astro2_estado to authenticated;
