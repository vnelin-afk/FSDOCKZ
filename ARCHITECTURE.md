Project: Document Generator

Stack:
- Next.js (App Router)
- NextAuth (Google OAuth)
- Google Drive API
- Notion API
- OpenAI API

Main flow:

User
↓
Login with Google
↓
NextAuth session (Google access token)
↓
API routes
↓
Google Drive (templates)
↓
OpenAI (generation)
↓
Generated document

Template format:
Google Docs

Placeholders format:
{{variable}}

Rules:
- AI must only fill placeholders
- Template structure must not change