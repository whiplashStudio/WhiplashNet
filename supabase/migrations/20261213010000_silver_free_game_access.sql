-- Active Silver membership grants temporary access to LOW POLY: INFINITE
-- after its public free launch offer ends. Existing library owners keep their copy.
-- The game's launch-free claim RPC remains restricted to titles currently marked Free.
create or replace function private.claim_free_game(p_game_slug text)
returns table(game_id uuid, acquired_at timestamptz)
language plpgsql security definer set search_path = public, pg_temp
as $function$
declare v_user_id uuid := auth.uid(); v_game public.games%rowtype;
begin
 if v_user_id is null then raise exception 'Sign in to add this game to your library.' using errcode='28000'; end if;
 select * into v_game from public.games where slug=p_game_slug and is_published=true and lower(coalesce(price_label,''))='free';
 if not found then raise exception 'This game is not currently available as a free title.' using errcode='22023'; end if;
 insert into public.user_games(user_id,game_id) values(v_user_id,v_game.id) on conflict on constraint user_games_pkey do nothing;
 return query select ug.game_id,ug.acquired_at from public.user_games ug where ug.user_id=v_user_id and ug.game_id=v_game.id;
end; $function$;
revoke all on function private.claim_free_game(text) from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.claim_free_game(text) to authenticated;
create or replace function public.claim_free_game(p_game_slug text)
returns table(game_id uuid, acquired_at timestamptz)
language sql security invoker set search_path=public,private,pg_temp
as $function$ select * from private.claim_free_game(p_game_slug); $function$;
revoke all on function public.claim_free_game(text) from public,anon;
grant execute on function public.claim_free_game(text) to authenticated;
