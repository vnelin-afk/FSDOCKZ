import { google } from "googleapis";

const drive = google.drive("v3");

export async function getTemplates(accessToken: string) {
  const folderId = process.env.GOOGLE_TEMPLATES_FOLDER_ID;

  if (!folderId) {
    throw new Error("GOOGLE_TEMPLATES_FOLDER_ID is not defined");
  }

  // (The comment about the query is not needed with the googleapis library,
  // as we pass the query in the request options)

  const res = await drive.files.list({
    q: `'${folderId}' in parents and mimeType='application/vnd.google-apps.document' and trashed=false`,
    fields: "files(id, name, mimeType, parents)",
    auth: accessToken,
    pageSize: 50,
  });

  console.log("Drive files:", res.data.files);

  return res.data.files || [];
}
