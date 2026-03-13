Task 1
Create API route:
/api/template/[id]

Function:
Retrieve Google Docs content.

Requirements:
- Use Google Drive API
- Export document as text/plain
- Use OAuth access token from session

Return document text.

---

Task 2
Connect Notion API.

Create module:
lib/notion.ts

Function:
getClients()

Return:
id
name
company

---

Task 3
Implement API:
/api/clients

Return Notion clients.

---

Task 4
Implement document generation.

API:
/api/generate

Input:
clientId
templateId
notes

Process:
template + client data + notes → OpenAI

Return generated document.