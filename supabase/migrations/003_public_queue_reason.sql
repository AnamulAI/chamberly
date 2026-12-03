-- Show the logged reason publicly when a patient was moved ahead in the queue.
-- Only the reason text is exposed: no actor, no phone, no full name.
create or replace view public_queue as
  select
    a.session_id,
    a.token,
    a.queue_order,
    a.status,
    mask_name(a.patient_name) as masked_name,
    (
      select e.reason
      from queue_events e
      where e.appointment_id = a.id and e.kind = 'moved'
      order by e.id desc
      limit 1
    ) as move_reason
  from appointments a;

grant select on public_queue to anon, authenticated;
