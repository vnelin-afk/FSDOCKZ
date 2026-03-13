export async function copyTemplate(templateId: string, accessToken: string, folderId?: string) {
  const body: any = {
    name: "Generated Document",
    mimeType: "application/vnd.google-apps.document",
  };

  if (folderId) {
    body.parents = [folderId];
  }

  const res = await fetch(
    "https://www.googleapis.com/drive/v3/files/" + templateId + "/copy?supportsAllDrives=true",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const error = await res.text();
    throw new Error("Failed to copy template: " + error);
  }

  const data = await res.json();
  return data.id;
}

export async function getDocument(documentId: string, accessToken: string) {
  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    const error = await res.text();
    throw new Error("Failed to fetch document: " + error);
  }

  return res.json();
}

export async function applyBatchUpdate(
  documentId: string,
  requests: any[],
  accessToken: string
) {
  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests,
      }),
    }
  );

  if (!res.ok) {
    const error = await res.text();
    throw new Error("Failed to update document: " + error);
  }

  return res.json();
}