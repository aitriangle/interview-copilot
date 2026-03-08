-- ============================================================
-- InterviewCopilot — Supabase Schema
-- Run this in your Supabase project's SQL Editor
-- ============================================================

-- Enable pgvector extension for semantic search (replaces Qdrant)
create extension if not exists vector;

-- ── Users ──────────────────────────────────────────────────────────────────────
create table if not exists users (
  id          uuid primary key default gen_random_uuid(),
  email       text unique not null,
  password_hash text not null,
  name        text not null,
  created_at  timestamptz default now()
);

-- ── Applications ───────────────────────────────────────────────────────────────
create table if not exists applications (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references users(id) on delete cascade,
  company               text not null,
  role                  text not null,
  status                text default 'preparing',
  job_description_text  text,
  interview_date        text,
  notes                 text,
  created_at            timestamptz default now(),
  updated_at            timestamptz default now()
);

create index if not exists idx_applications_user_id on applications(user_id);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace trigger applications_updated_at
  before update on applications
  for each row execute function update_updated_at();

-- ── Candidate Profile (global — one active profile) ────────────────────────────
create table if not exists candidate_profile (
  id         uuid primary key default gen_random_uuid(),
  profile    jsonb,
  stories    text,
  updated_at timestamptz default now()
);

-- ── Global Job Description (replaces file-based job_description.md) ────────────
create table if not exists global_job_description (
  id         uuid primary key default gen_random_uuid(),
  text       text,
  updated_at timestamptz default now()
);

-- ── Document Chunks for RAG (replaces Qdrant candidate_documents collection) ───
-- text-embedding-3-small produces 1536-dimensional vectors
create table if not exists document_chunks (
  id        uuid primary key default gen_random_uuid(),
  source    text not null,   -- 'candidate_profile', 'star_stories', 'job_description', filename, etc.
  text      text not null,
  embedding vector(1536),
  metadata  jsonb default '{}',
  created_at timestamptz default now()
);

create index if not exists idx_document_chunks_source on document_chunks(source);

-- IVFFlat index for fast approximate nearest-neighbour search
-- (create after inserting data for best performance)
-- create index on document_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- ── QA Cache (replaces Qdrant qa_cache collection) ─────────────────────────────
create table if not exists qa_cache (
  id                 uuid primary key default gen_random_uuid(),
  question           text not null,
  answer             text not null,
  intent             text,
  provider           text,
  question_embedding vector(1536),
  created_at         timestamptz default now()
);

-- ── Helper function: cosine similarity search for document chunks ───────────────
create or replace function match_chunks(
  query_embedding vector(1536),
  match_count     int     default 5,
  filter_source   text    default null
)
returns table (
  id       uuid,
  source   text,
  text     text,
  similarity float
)
language sql stable as $$
  select
    id,
    source,
    text,
    1 - (embedding <=> query_embedding) as similarity
  from document_chunks
  where
    filter_source is null or source = filter_source
  order by embedding <=> query_embedding
  limit match_count;
$$;

-- ── Helper function: cosine similarity search for QA cache ─────────────────────
create or replace function match_qa_cache(
  query_embedding vector(1536),
  similarity_threshold float default 0.80,
  match_count     int   default 1
)
returns table (
  id         uuid,
  question   text,
  answer     text,
  intent     text,
  provider   text,
  similarity float
)
language sql stable as $$
  select
    id,
    question,
    answer,
    intent,
    provider,
    1 - (question_embedding <=> query_embedding) as similarity
  from qa_cache
  where 1 - (question_embedding <=> query_embedding) >= similarity_threshold
  order by question_embedding <=> query_embedding
  limit match_count;
$$;
