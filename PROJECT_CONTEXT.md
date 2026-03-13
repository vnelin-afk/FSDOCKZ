Project: Document Generator

Stack:
- Next.js (App Router)
- NextAuth (Google OAuth)
- Notion API (client data)
- Google Drive API (templates)
- OpenAI API (generation)

Current status:

Implemented:
- Next.js project
- Google OAuth login
- Clients API
- Templates API
- UI with client and template selection

Next tasks:
1. Read templates from Google Drive
2. Connect Notion API for clients
3. Implement document generation
4. Display generated document

Rules:
- Do not change architecture
- Do not add new frameworks
- Modify only requested files

Always import project files using the alias "@/".

Example:
@/lib/googleDrive
@/lib/notion
@/lib/auth

Never use relative imports like:
lib/...
../lib/...