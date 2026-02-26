-- =========================================================================
-- SQUASH: SUPABASE SETUP & SEED SCRIPT
-- =========================================================================
-- QUICK LOGIN GUIDE (Default Password: password123)
-- Admin:    admin@squash.com
-- Lead:     lead@squash.com
-- Dev:      dev@squash.com | dev2@squash.com
-- QA:       qa@squash.com   | qa2@squash.com
-- PM:       pm@squash.com
-- Designer: design@squash.com
-- =========================================================================

-- 1. Pastikan Ekstensi Aktif
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Buat Tabel Jika Belum Ada (Safe Mode)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT
);

CREATE TABLE IF NOT EXISTS public.teams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' NOT NULL
);

CREATE TABLE IF NOT EXISTS public.sprints (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  name TEXT NOT NULL,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  status TEXT DEFAULT 'planned' NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.issues (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'todo' NOT NULL,
  priority TEXT DEFAULT 'task' NOT NULL,
  priority_level TEXT DEFAULT 'medium' NOT NULL,
  sprint_id UUID REFERENCES public.sprints(id) ON DELETE SET NULL,
  assignee_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  platform TEXT
);

CREATE TABLE IF NOT EXISTS public.issue_comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  content TEXT NOT NULL,
  issue_id UUID REFERENCES public.issues(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL
);

-- Ensure optional columns exist (safe for re-runs)
ALTER TABLE public.issues ADD COLUMN IF NOT EXISTS platform TEXT;

-- 3. Row Level Security (RLS) Configuration
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issue_comments ENABLE ROW LEVEL SECURITY;

-- Function to check if user has admin/lead/pm role WITHOUT recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.team_members
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'lead', 'pm')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3a. Issues Table Policies
-- Allow all authenticated users to see issues (Backlog/All Issues)
DROP POLICY IF EXISTS "Authenticated users can view all issues" ON public.issues;
CREATE POLICY "Authenticated users can view all issues" 
ON public.issues FOR SELECT 
TO authenticated 
USING (true);

-- Allow all authenticated users to create issues
DROP POLICY IF EXISTS "Authenticated users can create issues" ON public.issues;
CREATE POLICY "Authenticated users can create issues" 
ON public.issues FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = creator_id);

-- Restrict Updates: Only PIC (assignee), Admin, Lead, or PM can update the issue
DROP POLICY IF EXISTS "Only PIC or Admin can update issues" ON public.issues;
CREATE POLICY "Only PIC or Admin can update issues" 
ON public.issues FOR UPDATE 
TO authenticated 
USING (
  auth.uid() = assignee_id OR public.is_admin()
);

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT 
TO authenticated 
USING (true);

-- 3c. Team Members & Teams Table Policies
DROP POLICY IF EXISTS "Users can view team memberships" ON public.team_members;
CREATE POLICY "Users can view team memberships" 
ON public.team_members FOR SELECT 
TO authenticated 
USING (true);

-- Allow admins, leads, and pms to manage team members
DROP POLICY IF EXISTS "Admins can manage team members" ON public.team_members;
CREATE POLICY "Admins can manage team members" 
ON public.team_members FOR ALL
TO authenticated 
USING (public.is_admin());

DROP POLICY IF EXISTS "Users can view teams" ON public.teams;
CREATE POLICY "Users can view teams" 
ON public.teams FOR SELECT 
TO authenticated 
USING (true);

-- 3d. Sprints Table Policies
DROP POLICY IF EXISTS "Users can view sprints" ON public.sprints;
CREATE POLICY "Users can view sprints" 
ON public.sprints FOR SELECT 
TO authenticated 
USING (true);

-- Allow admins, leads, and pms to manage sprints
DROP POLICY IF EXISTS "Admins can manage sprints" ON public.sprints;
CREATE POLICY "Admins can manage sprints" 
ON public.sprints FOR ALL
TO authenticated 
USING (public.is_admin());

-- 3e. Issue Comments Table Policies
DROP POLICY IF EXISTS "Authenticated users can view comments" ON public.issue_comments;
CREATE POLICY "Authenticated users can view comments" 
ON public.issue_comments FOR SELECT 
TO authenticated 
USING (true);

DROP POLICY IF EXISTS "Authenticated users can create comments" ON public.issue_comments;
CREATE POLICY "Authenticated users can create comments" 
ON public.issue_comments FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own comments or admins" ON public.issue_comments;
CREATE POLICY "Users can update own comments or admins" 
ON public.issue_comments FOR UPDATE 
TO authenticated 
USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can delete own comments or admins" ON public.issue_comments;
CREATE POLICY "Users can delete own comments or admins" 
ON public.issue_comments FOR DELETE 
TO authenticated 
USING (auth.uid() = user_id OR public.is_admin());


-- 4. INSERT DUMMY DATA (Users, Team, Sprints, Issues)
DO $$
DECLARE
  admin_user_id UUID := '00000000-0000-0000-0000-000000000001'::uuid;
  dev_user_id UUID := '00000000-0000-0000-0000-000000000002'::uuid;
  qa_user_id UUID := '00000000-0000-0000-0000-000000000003'::uuid;
  pm_user_id UUID := '00000000-0000-0000-0000-000000000004'::uuid;
  dev2_user_id UUID := '00000000-0000-0000-0000-000000000005'::uuid;
  qa2_user_id UUID := '00000000-0000-0000-0000-000000000006'::uuid;
  lead_user_id UUID := '00000000-0000-0000-0000-000000000007'::uuid;
  design_user_id UUID := '00000000-0000-0000-0000-000000000008'::uuid;
  dummy_team_id UUID := '11111111-1111-1111-1111-111111111111'::uuid;
  active_sprint_id UUID := '22222222-2222-2222-2222-222222222222'::uuid;
BEGIN

  -- A. Insert ke auth.users
  -- Admin: admin@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@squash.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, 
      email_confirmed_at, recovery_sent_at, last_sign_in_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', admin_user_id, 'authenticated', 'authenticated', 'admin@squash.com', crypt('password123', gen_salt('bf')),
      NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (admin_user_id, admin_user_id, admin_user_id, format('{"sub":"%s","email":"%s"}', admin_user_id, 'admin@squash.com')::jsonb, 'email', NOW(), NOW(), NOW());
  ELSE
    SELECT id INTO admin_user_id FROM auth.users WHERE email = 'admin@squash.com';
  END IF;

  -- Developer: dev@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'dev@squash.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, 
      email_confirmed_at, recovery_sent_at, last_sign_in_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', dev_user_id, 'authenticated', 'authenticated', 'dev@squash.com', crypt('password123', gen_salt('bf')),
      NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (dev_user_id, dev_user_id, dev_user_id, format('{"sub":"%s","email":"%s"}', dev_user_id, 'dev@squash.com')::jsonb, 'email', NOW(), NOW(), NOW());
  ELSE
    SELECT id INTO dev_user_id FROM auth.users WHERE email = 'dev@squash.com';
  END IF;

  -- QA: qa@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'qa@squash.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, 
      email_confirmed_at, recovery_sent_at, last_sign_in_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', qa_user_id, 'authenticated', 'authenticated', 'qa@squash.com', crypt('password123', gen_salt('bf')),
      NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (qa_user_id, qa_user_id, qa_user_id, format('{"sub":"%s","email":"%s"}', qa_user_id, 'qa@squash.com')::jsonb, 'email', NOW(), NOW(), NOW());
  ELSE
    SELECT id INTO qa_user_id FROM auth.users WHERE email = 'qa@squash.com';
  END IF;

  -- PM: pm@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'pm@squash.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, 
      email_confirmed_at, recovery_sent_at, last_sign_in_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', pm_user_id, 'authenticated', 'authenticated', 'pm@squash.com', crypt('password123', gen_salt('bf')),
      NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (pm_user_id, pm_user_id, pm_user_id, format('{"sub":"%s","email":"%s"}', pm_user_id, 'pm@squash.com')::jsonb, 'email', NOW(), NOW(), NOW());
  ELSE
    SELECT id INTO pm_user_id FROM auth.users WHERE email = 'pm@squash.com';
  END IF;

  -- Developer 2: dev2@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'dev2@squash.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, 
      email_confirmed_at, recovery_sent_at, last_sign_in_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', dev2_user_id, 'authenticated', 'authenticated', 'dev2@squash.com', crypt('password123', gen_salt('bf')),
      NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (dev2_user_id, dev2_user_id, dev2_user_id, format('{"sub":"%s","email":"%s"}', dev2_user_id, 'dev2@squash.com')::jsonb, 'email', NOW(), NOW(), NOW());
  ELSE
    SELECT id INTO dev2_user_id FROM auth.users WHERE email = 'dev2@squash.com';
  END IF;

  -- QA 2: qa2@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'qa2@squash.com') THEN
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, 
      email_confirmed_at, recovery_sent_at, last_sign_in_at, 
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', qa2_user_id, 'authenticated', 'authenticated', 'qa2@squash.com', crypt('password123', gen_salt('bf')),
      NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (qa2_user_id, qa2_user_id, qa2_user_id, format('{"sub":"%s","email":"%s"}', qa2_user_id, 'qa2@squash.com')::jsonb, 'email', NOW(), NOW(), NOW());
  ELSE
    SELECT id INTO qa2_user_id FROM auth.users WHERE email = 'qa2@squash.com';
  END IF;

  -- Lead: lead@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'lead@squash.com') THEN
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', lead_user_id, 'authenticated', 'authenticated', 'lead@squash.com', crypt('password123', gen_salt('bf')), NOW(), '{"provider":"email"}', '{}', NOW(), NOW());
  ELSE
    SELECT id INTO lead_user_id FROM auth.users WHERE email = 'lead@squash.com';
  END IF;

  -- Designer: design@squash.com
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'design@squash.com') THEN
    INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', design_user_id, 'authenticated', 'authenticated', 'design@squash.com', crypt('password123', gen_salt('bf')), NOW(), '{"provider":"email"}', '{}', NOW(), NOW());
  ELSE
    SELECT id INTO design_user_id FROM auth.users WHERE email = 'design@squash.com';
  END IF;

  -- B. Auto-insert ke profile (UPSERT)
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (admin_user_id, 'admin@squash.com', 'Admin Squash') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;
  
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (dev_user_id, 'dev@squash.com', 'Dev Squash') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;
  
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (qa_user_id, 'qa@squash.com', 'QA Squash') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (pm_user_id, 'pm@squash.com', 'PM Squash') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (dev2_user_id, 'dev2@squash.com', 'Dev 2 Squash') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (qa2_user_id, 'qa2@squash.com', 'QA 2 Squash') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (lead_user_id, 'lead@squash.com', 'Team Lead') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (design_user_id, 'design@squash.com', 'UX Designer') 
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, email = EXCLUDED.email;

  -- C. Buat Team Default
  IF NOT EXISTS (SELECT 1 FROM public.teams WHERE id = dummy_team_id) THEN
      INSERT INTO public.teams (id, name)
      VALUES (dummy_team_id, 'Durioo Dev Team');
  END IF;

  -- D. Hubungkan Users ke Team (Bersihkan dulu agar tidak duplikat/salah role)
  DELETE FROM public.team_members WHERE team_id = dummy_team_id;

  INSERT INTO public.team_members (team_id, user_id, role)
  VALUES 
    (dummy_team_id, admin_user_id, 'admin'),
    (dummy_team_id, dev_user_id, 'developer'),
    (dummy_team_id, qa_user_id, 'qa'),
    (dummy_team_id, pm_user_id, 'pm'),
    (dummy_team_id, dev2_user_id, 'developer'),
    (dummy_team_id, qa2_user_id, 'qa'),
    (dummy_team_id, lead_user_id, 'lead'),
    (dummy_team_id, design_user_id, 'developer');

  -- E. Buat Sprint Aktif Sebagai Default
  IF NOT EXISTS (SELECT 1 FROM public.sprints WHERE id = active_sprint_id) THEN
      INSERT INTO public.sprints (id, name, start_date, end_date, status, team_id)
      VALUES (active_sprint_id, 'Sprint 1: Alpha Release', NOW(), NOW() + interval '14 days', 'active', dummy_team_id);
  END IF;

  -- F. Inject Isu-isu Dummy (Full Relations: platform, assignee, sprint, priority, priority_level, status)
  IF NOT EXISTS (SELECT 1 FROM public.issues WHERE team_id = dummy_team_id) THEN
      INSERT INTO public.issues (title, description, status, priority, priority_level, sprint_id, creator_id, team_id, assignee_id, platform)
      VALUES 
        -- Sprint Issues (active_sprint_id)
        ('Welcome to the Preview',           'Introduction to the Squash dashboard and basic features.',                          'done',        'task',    'medium', active_sprint_id, admin_user_id,  dummy_team_id, dev_user_id,    'Design'),
        ('Review the Dashboard UI',          'Gather feedback on the new minimalist dense layout.',                               'in-progress', 'feature', 'high',   active_sprint_id, admin_user_id,  dummy_team_id, dev2_user_id,   'Frontend'),
        ('Explore Navigation & Sidebar',     'Verify the keyboard shortcuts and sidebar responsiveness.',                        'todo',        'task',    'medium', active_sprint_id, lead_user_id,   dummy_team_id, dev_user_id,    'UX'),
        ('Fix Login Page Redirect Bug',      'After login, users are sometimes redirected to /404 instead of /dashboard.',       'in-progress', 'bug',     'urgent', active_sprint_id, qa_user_id,     dummy_team_id, dev2_user_id,   'Web'),
        ('Implement Sprint Board View',      'Add a Kanban-style board view for the active sprint.',                             'todo',        'feature', 'high',   active_sprint_id, pm_user_id,     dummy_team_id, dev_user_id,    'Frontend'),
        ('Write Unit Tests for Auth Flow',   'Cover login, logout, and session expiry with Jest tests.',                         'todo',        'task',    'medium', active_sprint_id, lead_user_id,   dummy_team_id, qa_user_id,     'Backend'),
        ('Design Sprint Detail Page',        'Create a high-fidelity mockup for the sprint detail view.',                        'done',        'task',    'medium', active_sprint_id, admin_user_id,  dummy_team_id, design_user_id, 'Design'),
        ('API Rate Limit Handling',          'Gracefully handle 429 errors from Supabase and retry with backoff.',               'in-progress', 'bug',     'high',   active_sprint_id, dev_user_id,    dummy_team_id, dev2_user_id,   'API'),
        ('Accessibility Audit Pass 1',       'Run axe-core audit on all public pages and fix critical violations.',              'todo',        'task',    'medium', active_sprint_id, design_user_id, dummy_team_id, qa2_user_id,    'UX'),
        ('Mobile Responsive Sidebar',        'Ensure the sidebar collapses correctly on screens below 768px.',                   'done',        'feature', 'low',    active_sprint_id, dev_user_id,    dummy_team_id, dev_user_id,    'Mobile'),

        -- Backlog Issues (sprint_id = NULL)
        ('Setup Next.js Project & Supabase', 'Initialize Next.js with Tailwind and Shadcn integration.',                         'done',        'task',    'high',   NULL,             admin_user_id,  dummy_team_id, dev_user_id,    'Backend'),
        ('Add Dark Mode Toggle',             'Users should be able to switch between dark and light mode.',                      'todo',        'feature', 'low',    NULL,             pm_user_id,     dummy_team_id, dev_user_id,    'UI/UX'),
        ('Optimize Global Search',           'Hit CMD+K to search all issues effectively with live filtering.',                  'todo',        'feature', 'medium', NULL,             lead_user_id,   dummy_team_id, dev2_user_id,   'Core'),
        ('Write E2E API Tests',              'Test all API endpoints using Jest or Playwright.',                                  'todo',        'task',    'medium', NULL,             qa_user_id,     dummy_team_id, qa2_user_id,    'Backend'),
        ('Investigate Memory Leak',          'App memory usage grows over time on the sprint board page.',                       'todo',        'bug',     'high',   NULL,             dev_user_id,    dummy_team_id, dev2_user_id,   'Frontend'),
        ('Notifications System Design',      'Design a real-time notification system for issue updates and mentions.',           'todo',        'feature', 'medium', NULL,             pm_user_id,     dummy_team_id, design_user_id, 'Core'),
        ('Add CSV Export for Issues',        'Allow admins to export all issues as a CSV file.',                                 'todo',        'feature', 'low',    NULL,             admin_user_id,  dummy_team_id, dev_user_id,    'Backend'),
        ('Refactor Supabase Query Layer',    'Move all raw Supabase queries into a dedicated service layer for testability.',    'todo',        'task',    'medium', NULL,             lead_user_id,   dummy_team_id, dev2_user_id,   'Backend'),
        ('Profile Page for Users',           'Allow users to view and update their profile info and avatar.',                    'todo',        'feature', 'low',    NULL,             pm_user_id,     dummy_team_id, design_user_id, 'Web'),
        ('Fix Tooltip Z-index Issue',        'Tooltips appear behind modals on the backlog and sprint pages.',                   'todo',        'bug',     'medium', NULL,             qa2_user_id,    dummy_team_id, dev_user_id,    'UI/UX'),
        ('Add Pagination to Issue List',     'Issues page should paginate after 50 results instead of loading all at once.',     'todo',        'task',    'medium', NULL,             dev_user_id,    dummy_team_id, dev2_user_id,   'Frontend'),
        ('Implement Webhook for CI/CD',      'Trigger build & deploy pipeline on sprint completion via webhook.',                'todo',        'feature', 'low',    NULL,             lead_user_id,   dummy_team_id, dev_user_id,    'API'),
        ('Onboarding Flow for New Users',    'Guide new users through team creation and first issue on first login.',            'todo',        'feature', 'medium', NULL,             pm_user_id,     dummy_team_id, design_user_id, 'UX'),
        ('Fix Date Picker Timezone Bug',     'Sprint end dates save in UTC but display in wrong local timezone.',                'todo',        'bug',     'high',   NULL,             qa_user_id,     dummy_team_id, dev2_user_id,   'Backend');
  END IF;
    
-- 5. SETUP STORAGE BUCKET FOR ATTACHMENTS
-- Catatan: Ekstensi 'storage' biasanya aktif secara default di Supabase.
INSERT INTO storage.buckets (id, name, public)
VALUES ('issue-attachments', 'issue-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Policy agar semua user authenticated bisa upload
DROP POLICY IF EXISTS "Allow public upload for authenticated users" ON storage.objects;
CREATE POLICY "Allow public upload for authenticated users" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'issue-attachments');

-- Policy agar semua user authenticated bisa lihat
DROP POLICY IF EXISTS "Allow public view for authenticated users" ON storage.objects;
CREATE POLICY "Allow public view for authenticated users" 
ON storage.objects FOR SELECT 
TO authenticated 
USING (bucket_id = 'issue-attachments');

-- 6. DASHBOARD QUERY PARAMETERS (RELATIONS)
-- To fetch issues with PIC (assignee) details in the dashboard/API:
-- Query Param: select=*,assignee:assignee_id(full_name, avatar_url)

END $$;

-- 7. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
