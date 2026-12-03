-- Make the queue log tamper-evident: the actor is always the signed-in user.
-- Clients no longer send an actor; the database fills it in and rejects a spoofed one.
alter table queue_events alter column actor set default auth.uid();

drop policy events_insert on queue_events;
create policy events_insert on queue_events for insert
  with check (is_session_member(session_id) and actor = auth.uid());
