-- Narong Online Academy V7.1 — PostgreSQL / Supabase Schema
-- Covers: Learners, Courses (Course Master), Learning Sessions, Assessments (hidden answer keys), Certificates (18 columns + audit fields)

create extension if not exists pgcrypto;

-- 1. Learners
create table if not exists public.learners (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  phone text not null,
  full_name_en text not null,
  preferred_language text not null default 'th',
  pdpa_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Course Master
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  course_code text not null unique,
  title text not null,
  subject_category text not null,
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced', 'Executive')),
  duration_text text not null,
  learning_goal text,
  objectives_json jsonb not null default '[]'::jsonb,
  modules_json jsonb not null default '[]'::jsonb,
  outcomes_json jsonb not null default '[]'::jsonb,
  is_official boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Learning Sessions (State Machine)
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid references public.learners(id) on delete set null,
  course_id uuid references public.courses(id) on delete cascade,
  state text not null check (state in (
    'COURSE_DESIGN',
    'LEARNING',
    'REVIEW',
    'PAUSED',
    'TESTING',
    'FAILED',
    'PASSED',
    'DATA_CONFIRMED',
    'CERTIFICATE_ISSUED',
    'RECORD_READY',
    'RECORDED'
  )) default 'COURSE_DESIGN',
  current_module_index integer not null default 0,
  chat_summary text,
  progress_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Assessments (Answer keys stored server-side ONLY; never sent to client before final submission)
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  learner_full_name_confirmed text not null,
  attempt_number integer not null default 1,
  question_count integer not null check (question_count in (10, 20)),
  questions_json jsonb not null,        -- includes id, stem, options A-D, topic
  answer_key_json jsonb not null,       -- SERVER ONLY: { "q1": { "answer": "B", "explanation": "..." } }
  submitted_answers_json jsonb,
  score integer,
  percentage numeric(5,2),
  result text check (result in ('PASSED', 'FAILED')),
  weak_areas_json jsonb default '[]'::jsonb,
  locked_at timestamptz not null default now(),
  submitted_at timestamptz
);

-- 5. Certificates (Includes all 18 official V7.1 Google Sheet columns + internal tracking)
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.learning_sessions(id) on delete set null,
  assessment_id uuid references public.assessments(id) on delete set null,

  -- Official 18 Columns (exact V7.1 order in view below)
  certificate_id text not null unique,
  completion_date date not null,
  learner_full_name text not null,
  email text not null,
  phone text not null,
  course_title text not null,
  subject_category text not null,
  duration text not null,
  test_question_count integer not null check (test_question_count in (10, 20)),
  score text not null,
  percentage text not null,
  result text not null default 'PASSED' check (result = 'PASSED'),
  instructor text not null default 'Dr. Narong Tomcharoen',
  academy text not null default 'Narong Online Academy',
  certificate_status text not null default 'ACTIVE' check (certificate_status in ('ACTIVE', 'SUPERSEDED', 'REVOKED')),
  name_confirmed text not null default 'YES' check (name_confirmed = 'YES'),
  certificate_image_url text not null default '-',
  qr_verification_url text not null default '-',
  remark text not null default 'Certificate of Completion issued after passing final test.',

  -- Internal audit & sync tracking
  course_code text not null,
  level text not null,
  pdf_url text default '-',
  sync_status text not null default 'RECORD_READY' check (sync_status in ('RECORD_READY', 'RECORDED', 'FAILED')),
  sheet_row_number integer,
  created_at timestamptz not null default now()
);

-- Atomic sequence helper to prevent Certificate ID collisions
create table if not exists public.certificate_sequences (
  seq_date date not null,
  course_code text not null,
  last_number integer not null default 0,
  primary key (seq_date, course_code)
);

create or replace function public.next_certificate_seq(p_date date, p_course_code text)
returns integer
language plpgsql
as $$
declare
  v_next integer;
begin
  insert into public.certificate_sequences (seq_date, course_code, last_number)
  values (p_date, upper(p_course_code), 1)
  on conflict (seq_date, course_code)
  do update set last_number = public.certificate_sequences.last_number + 1
  returning last_number into v_next;
  return v_next;
end;
$$;

-- Official 18-Column View for Google Sheets export
create or replace view public.v_certificates_18col as
select
  certificate_id as "Certificate ID",
  to_char(completion_date, 'DD Mon YYYY') as "Completion Date",
  learner_full_name as "Learner Full Name",
  email as "Email",
  course_title as "Course Title",
  subject_category as "Subject Category",
  duration as "Duration",
  test_question_count as "Test Question Count",
  score as "Score",
  percentage as "Percentage",
  result as "Result",
  instructor as "Instructor",
  academy as "Academy",
  certificate_status as "Certificate Status",
  name_confirmed as "Name Confirmed",
  certificate_image_url as "Certificate Image URL",
  qr_verification_url as "QR Verification URL",
  remark as "Remark",
  phone as "Phone"
from public.certificates
order by created_at desc;

-- Enable Row Level Security (configure policies before production launch)
alter table public.learners enable row level security;
alter table public.assessments enable row level security;
alter table public.certificates enable row level security;
