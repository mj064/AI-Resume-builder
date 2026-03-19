# AI Resume Builder

AI Resume Builder is a full-stack platform for improving resumes with practical AI workflows.

It currently includes:
- Resume input and builder experience
- ATS score estimation against a job description
- Job description parsing and keyword extraction
- Bullet point enhancement
- Skill-gap visualization
- Interview prep question generation
- PDF export templates
- Local AI support through Ollama

## Why This Repo Matters

This repository is the base of a much larger product. The current version proves the core flow end-to-end:
- Ingest resume and job description
- Analyze fit and identify improvements
- Help the user improve content quickly
- Export a polished, ATS-friendly result

The architecture is intentionally structured for scale, so future integrations can be added without rewriting everything.

## Tech Overview

- Frontend: Next.js, React, TypeScript, Tailwind
- Backend: FastAPI (Python)
- AI Providers: Local Ollama now, cloud providers optional later
- Data Layer: Prepared for Supabase integration

## Run Locally

1. Install frontend dependencies:

   npm install

2. Start backend from the backend folder:

   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

3. Start frontend from project root:

   npx next dev -p 3001

4. Open:
- Frontend: http://localhost:3001
- Backend health: http://localhost:8000/health

## Current Status

This is a strong foundation release, not the final product.

Implemented:
- End-to-end feature flow
- Backend API integration from frontend
- Local model support
- CORS and local development setup

Planned upgrades:
- Better model orchestration and prompt versioning
- User accounts and persistent history
- More robust resume parsing and section intelligence
- Advanced ATS explainability
- Cover letter and outreach generation enhancements
- Deployment hardening, observability, and test coverage

## Roadmap Direction

The long-term goal is to evolve this into an AI career co-pilot, not just a resume editor.

Near-term integration opportunities:
- Job board ingestion APIs
- GitHub/LinkedIn profile enrichment
- Real-time interview simulation
- Team review and collaboration workflow
- Multi-model routing for quality and cost optimization

## License

This project is currently shared as a development base and portfolio-grade starter for future expansion.
