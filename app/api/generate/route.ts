import { NextResponse } from "next/server";
import { getClients } from "@/lib/notion";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { copyTemplate, getDocument, applyBatchUpdate } from "@/lib/googleDocs";
import { generateMapping } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const { clientIds, templateIds, notes } = await request.json();

    if (!Array.isArray(clientIds) || !Array.isArray(templateIds)) {
      return NextResponse.json(
        { error: "clientIds and templateIds must be arrays" },
        { status: 400 }
      );
    }

    // Get session and access token
    const session: any = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const accessToken = session.accessToken;

    // Fetch clients and filter selected
    const clients = (await getClients()) as any[];
    const selectedClients = clients.filter((c) => clientIds.includes(c.id));

    const results: any[] = [];

    for (const client of selectedClients) {
      for (const templateId of templateIds) {
        // Copy template
        const newDocId = await copyTemplate(
          templateId,
          accessToken,
          process.env.GOOGLE_RESULTS_FOLDER_ID
        );

        // Fetch document structure
        const document = await getDocument(newDocId, accessToken);

        // Extract placeholders
        const placeholders = new Set<string>();
        function extractText(content: any) {
          if (!content) return;
          if (content.textRun?.content) {
            const matches = content.textRun.content.match(/{{(.*?)}}/g);
            if (matches) {
              matches.forEach((m: string) => {
                placeholders.add(m.replace(/[{}]/g, "").trim());
              });
            }
          }
        }
        document.body.content.forEach((block: any) => {
          block.paragraph?.elements?.forEach(extractText);
        });

        const placeholderList = Array.from(placeholders);

        // Generate AI mapping
        const aiResult = await generateMapping(
          placeholderList,
          client,
          notes
        );

        // Build replace requests
        const requests = Object.entries(aiResult.replacements).map(
          ([key, value]) => ({
            replaceAllText: {
              containsText: {
                text: `{{${key}}}`,
                matchCase: true,
              },
              replaceText: String(value),
            },
          })
        );

        // Apply replacements
        await applyBatchUpdate(newDocId, requests, accessToken);

        results.push({
          client: client["Назва компанії"],
          templateId,
          docUrl: `https://docs.google.com/document/d/${newDocId}`,
        });
      }
    }

    return NextResponse.json({ documents: results });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate document", details: String(error) },
      { status: 500 }
    );
  }
}