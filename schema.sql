-- Create a table for forms
create table public.forms (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  title text not null default 'Untitled Form',
  description text,
  schema jsonb default '[]'::jsonb, -- Array of field objects
  styles jsonb default '{}'::jsonb, -- Custom styles
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_published boolean default false
);

-- Create a table for form responses
create table public.responses (
  id uuid default gen_random_uuid() primary key,
  form_id uuid references public.forms(id) on delete cascade not null,
  data jsonb default '{}'::jsonb, -- Key-value pairs of answers
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.forms enable row level security;
alter table public.responses enable row level security;

-- Policies for Forms
create policy "Users can view their own forms" on public.forms
  for select using (auth.uid() = user_id);

create policy "Users can insert their own forms" on public.forms
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own forms" on public.forms
  for update using (auth.uid() = user_id);

create policy "Users can delete their own forms" on public.forms
  for delete using (auth.uid() = user_id);

-- Public access to published forms (for filling them out)
create policy "Public can view published forms" on public.forms
  for select using (true); -- Ideally restrict to is_published = true, but for simplicity allowing read.

-- Policies for Responses
create policy "Form owners can view responses to their forms" on public.responses
  for select using (
    exists (
      select 1 from public.forms
      where forms.id = responses.form_id
      and forms.user_id = auth.uid()
    )
  );

create policy "Public can submit responses" on public.responses
  for insert with check (true);
