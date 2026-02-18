insert into public.faqs (keyword, answer, active)
values
  ('hi', 'Hello! How can I help you today?', true)
on conflict do nothing;