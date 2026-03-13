import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

async function handleRequest() {
  try {
    const session: any = await getServerSession(authOptions);
    console.log("SESSION:", session);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const folderId = process.env.GOOGLE_TEMPLATES_FOLDER_ID;

    if (!folderId) {
      return NextResponse.json({ error: "GOOGLE_TEMPLATES_FOLDER_ID not set" }, { status: 500 });
    }

    const query = `'${folderId}' in parents and mimeType='application/vnd.google-apps.document' and trashed=false`;
    const url =
      "https://www.googleapis.com/drive/v3/files?q=" +
      encodeURIComponent(query) +
      "&fields=files(id,name)" +
      "&supportsAllDrives=true" +
      "&includeItemsFromAllDrives=true";

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json({ error: "Failed to fetch templates", details: errorText }, { status: 500 });
    }

    const data = await res.json();

    return NextResponse.json(data.files || []);
  } catch (error) {
    console.error("Templates API error:", error);
    return NextResponse.json(
      { error: "Failed to load templates", details: String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return handleRequest();
}

export async function POST() {
  return handleRequest();
}


