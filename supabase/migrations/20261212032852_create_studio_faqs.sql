-- Only published studio copy is visible through the Data API.
create table public.studio_faqs (
  position integer primary key check (position > 0),
  question text not null unique check (length(trim(question)) between 1 and 300),
  answer text not null check (length(trim(answer)) between 1 and 4000),
  published boolean not null default false
);

alter table public.studio_faqs enable row level security;
revoke all on public.studio_faqs from public, anon, authenticated;
grant select on public.studio_faqs to anon, authenticated;
create policy "Read published studio FAQs" on public.studio_faqs
  for select to anon, authenticated using (published);

insert into public.studio_faqs (position, question, answer, published) values
  (10, 'What does the price include?', 'Each package lists its design deliverables. Your written quote confirms the scope, formats, revisions and delivery milestones before work starts. Printing and other production costs are separate unless listed in that quote.', true),
  (20, 'Can I bring my existing logo?', 'Yes. Keep the artwork you already love. Choose background cleanup or simple vector conversion when needed, or request a quote for more complex restoration.', true),
  (30, 'Can you print the finished materials?', 'Print coordination and physical production are available by quote. Quantity, material, finish, shipping and tax determine the final price. You can also take production files to your preferred printer.', true),
  (40, 'What if I only need one thing?', 'Choose a small package or ask for an individual quote. You can add flyers, social graphics, apparel artwork and other items without purchasing a full launch package.', true),
  (50, 'How do revisions work?', 'Two revision rounds are included for entry design packages and each agreed premium deliverable. New directions and additional rounds are quoted clearly. An extra round on one existing deliverable starts at $25.', true),
  (60, 'Who owns the finished work?', 'Rights to the approved original work and any licensed elements are documented in your agreement. Your final files are delivered for you to keep and back up.', true);
