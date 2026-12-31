-- create pocketlesson schema
-- Teachers own classes. Students join with a code and see only their class.
-- Every table is granted, RLS-enabled, and policied in this file.

create schema if not exists private;

create table public.profiles (
  id text primary key default auth.uid() references auth."user"(id) on delete cascade,
  role text not null check (role in ('teacher', 'student')),
  display_name text not null,
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  name text not null,
  join_code text not null unique,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  display_name text not null,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

-- Membership lookup used by policies. Lives outside public so the Data API
-- does not serve it. Checks auth.uid() and returns only the caller's classes.
create function private.my_class_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select class_id
  from public.class_members
  where user_id = (select auth.uid())
$$;

create function private.teaches_class(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.classes
    where id = p_class_id
      and teacher_id = (select auth.uid())
  )
$$;

grant usage on schema private to authenticated;
grant execute on function private.my_class_ids() to authenticated;
grant execute on function private.teaches_class(uuid) to authenticated;

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  title_en text not null,
  title_ur text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  source_text text not null default '',
  source_kind text not null default 'text' check (source_kind in ('text', 'photo')),
  content_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table public.lesson_cards (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  position int not null,
  title_en text not null,
  title_ur text not null default '',
  body_en text not null,
  body_ur text not null default '',
  source_excerpt text not null default '',
  concept text not null default ''
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  position int not null,
  kind text not null check (kind in ('mcq', 'short')),
  prompt_en text not null,
  prompt_ur text not null default '',
  choices_en jsonb not null default '[]'::jsonb,
  choices_ur jsonb not null default '[]'::jsonb,
  answer_en text not null,
  answer_ur text not null default '',
  concept text not null default '',
  source_excerpt text not null default ''
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  display_name text not null,
  client_attempt_id text not null,
  score int not null default 0,
  max_score int not null default 0,
  completed_at timestamptz not null default now(),
  unique (student_id, client_attempt_id)
);

create table public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  student_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  response text not null default '',
  is_correct boolean not null default false,
  concept text not null default '',
  unique (attempt_id, question_id)
);

create table public.generation_cache (
  id uuid primary key default gen_random_uuid(),
  teacher_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  content_hash text not null,
  pack jsonb not null,
  created_at timestamptz not null default now(),
  unique (teacher_id, content_hash)
);

create table public.ai_rate_limits (
  teacher_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  window_start timestamptz not null,
  call_count int not null default 0,
  primary key (teacher_id, window_start)
);

create index profiles_role_idx on public.profiles (role);
create index classes_teacher_id_idx on public.classes (teacher_id);
create index classes_join_code_idx on public.classes (join_code);
create index class_members_user_id_idx on public.class_members (user_id);
create index lessons_class_id_idx on public.lessons (class_id);
create index lessons_teacher_id_idx on public.lessons (teacher_id);
create index lessons_status_idx on public.lessons (status);
create index lesson_cards_lesson_id_idx on public.lesson_cards (lesson_id);
create index quiz_questions_lesson_id_idx on public.quiz_questions (lesson_id);
create index quiz_attempts_lesson_id_idx on public.quiz_attempts (lesson_id);
create index quiz_attempts_class_id_idx on public.quiz_attempts (class_id);
create index quiz_attempts_student_id_idx on public.quiz_attempts (student_id);
create index quiz_answers_attempt_id_idx on public.quiz_answers (attempt_id);
create index quiz_answers_student_id_idx on public.quiz_answers (student_id);
create index quiz_answers_question_id_idx on public.quiz_answers (question_id);
create index generation_cache_teacher_id_idx on public.generation_cache (teacher_id);

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_cards enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.generation_cache enable row level security;
alter table public.ai_rate_limits enable row level security;

-- profiles: each user sees and edits only their own row
create policy "profiles_select_own" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- classes: teacher sees own classes; student sees classes they joined
create policy "classes_select_teacher_or_member" on public.classes for select to authenticated
  using (
    teacher_id = (select auth.uid())
    or id in (select private.my_class_ids())
  );
create policy "classes_insert_teacher" on public.classes for insert to authenticated
  with check (teacher_id = (select auth.uid()));
create policy "classes_update_teacher" on public.classes for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));
create policy "classes_delete_teacher" on public.classes for delete to authenticated
  using (teacher_id = (select auth.uid()));

-- class_members: student sees own membership; teacher sees members of own classes
create policy "members_select_self_or_teacher" on public.class_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.teaches_class(class_id))
  );
create policy "members_insert_self" on public.class_members for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "members_update_self" on public.class_members for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- lessons
create policy "lessons_select_teacher_or_published_member" on public.lessons for select to authenticated
  using (
    teacher_id = (select auth.uid())
    or (
      status = 'published'
      and class_id in (select private.my_class_ids())
    )
  );
create policy "lessons_insert_teacher" on public.lessons for insert to authenticated
  with check (
    teacher_id = (select auth.uid())
    and (select private.teaches_class(class_id))
  );
create policy "lessons_update_teacher" on public.lessons for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));
create policy "lessons_delete_teacher" on public.lessons for delete to authenticated
  using (teacher_id = (select auth.uid()));

-- cards and questions follow the parent lesson
create policy "cards_select_via_lesson" on public.lesson_cards for select to authenticated
  using (
    lesson_id in (
      select id from public.lessons
      where teacher_id = (select auth.uid())
         or (status = 'published' and class_id in (select private.my_class_ids()))
    )
  );
create policy "cards_insert_teacher" on public.lesson_cards for insert to authenticated
  with check (
    lesson_id in (select id from public.lessons where teacher_id = (select auth.uid()))
  );
create policy "cards_update_teacher" on public.lesson_cards for update to authenticated
  using (lesson_id in (select id from public.lessons where teacher_id = (select auth.uid())))
  with check (lesson_id in (select id from public.lessons where teacher_id = (select auth.uid())));
create policy "cards_delete_teacher" on public.lesson_cards for delete to authenticated
  using (lesson_id in (select id from public.lessons where teacher_id = (select auth.uid())));

create policy "questions_select_via_lesson" on public.quiz_questions for select to authenticated
  using (
    lesson_id in (
      select id from public.lessons
      where teacher_id = (select auth.uid())
         or (status = 'published' and class_id in (select private.my_class_ids()))
    )
  );
create policy "questions_insert_teacher" on public.quiz_questions for insert to authenticated
  with check (
    lesson_id in (select id from public.lessons where teacher_id = (select auth.uid()))
  );
create policy "questions_update_teacher" on public.quiz_questions for update to authenticated
  using (lesson_id in (select id from public.lessons where teacher_id = (select auth.uid())))
  with check (lesson_id in (select id from public.lessons where teacher_id = (select auth.uid())));
create policy "questions_delete_teacher" on public.quiz_questions for delete to authenticated
  using (lesson_id in (select id from public.lessons where teacher_id = (select auth.uid())));

-- attempts: student writes own; teacher reads attempts for own classes
create policy "attempts_select_own_or_teacher" on public.quiz_attempts for select to authenticated
  using (
    student_id = (select auth.uid())
    or (select private.teaches_class(class_id))
  );
create policy "attempts_insert_own" on public.quiz_attempts for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and class_id in (select private.my_class_ids())
  );
create policy "attempts_update_own" on public.quiz_attempts for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));

create policy "answers_select_own_or_teacher" on public.quiz_answers for select to authenticated
  using (
    student_id = (select auth.uid())
    or attempt_id in (
      select id from public.quiz_attempts
      where (select private.teaches_class(class_id))
    )
  );
create policy "answers_insert_own" on public.quiz_answers for insert to authenticated
  with check (student_id = (select auth.uid()));
create policy "answers_update_own" on public.quiz_answers for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));

create policy "cache_select_own" on public.generation_cache for select to authenticated
  using (teacher_id = (select auth.uid()));
create policy "cache_insert_own" on public.generation_cache for insert to authenticated
  with check (teacher_id = (select auth.uid()));
create policy "cache_update_own" on public.generation_cache for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));

create policy "rate_select_own" on public.ai_rate_limits for select to authenticated
  using (teacher_id = (select auth.uid()));
create policy "rate_insert_own" on public.ai_rate_limits for insert to authenticated
  with check (teacher_id = (select auth.uid()));
create policy "rate_update_own" on public.ai_rate_limits for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, update on public.class_members to authenticated;
grant select, insert, update, delete on public.lessons to authenticated;
grant select, insert, update, delete on public.lesson_cards to authenticated;
grant select, insert, update, delete on public.quiz_questions to authenticated;
grant select, insert, update on public.quiz_attempts to authenticated;
grant select, insert, update on public.quiz_answers to authenticated;
grant select, insert, update on public.generation_cache to authenticated;
grant select, insert, update on public.ai_rate_limits to authenticated;

-- Join by class code. Students never list every class; they present a code.
create function public.join_class(p_code text, p_display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid text := (select auth.uid());
  v_class uuid;
  v_name text := left(trim(p_display_name), 40);
begin
  if v_uid is null then
    raise exception 'Sign in before joining a class';
  end if;
  if v_name is null or length(v_name) < 1 then
    raise exception 'Display name is required';
  end if;

  select id into v_class
  from public.classes
  where join_code = upper(trim(p_code));

  if v_class is null then
    raise exception 'That class code was not found';
  end if;

  insert into public.profiles (id, role, display_name)
  values (v_uid, 'student', v_name)
  on conflict (id) do update
    set display_name = excluded.display_name;

  insert into public.class_members (class_id, user_id, display_name)
  values (v_class, v_uid, v_name)
  on conflict (class_id, user_id) do update
    set display_name = excluded.display_name;

  return v_class;
end;
$$;

revoke execute on function public.join_class(text, text) from public, anon;
grant execute on function public.join_class(text, text) to authenticated;
