const NOTION_API_KEY = process.env.NOTION_API_KEY;
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID;

if (!NOTION_API_KEY || !NOTION_DATABASE_ID) {
  throw new Error("NOTION_API_KEY and NOTION_DATABASE_ID must be defined");
}

function formatDate(dateString: string) {
  const d = new Date(dateString);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

function parseProperty(property: any): string {
  if (!property) return "";

  switch (property.type) {
    case "title":
      return property.title?.map((t: any) => t.plain_text).join("") || "";

    case "rich_text":
      return property.rich_text?.map((t: any) => t.plain_text).join("") || "";

    case "select":
      return property.select?.name || "";

    case "multi_select":
      return property.multi_select?.map((s: any) => s.name).join(", ") || "";

    case "number":
      return property.number?.toString() || "";

    case "date":
      return property.date?.start ? formatDate(property.date.start) : "";

    case "checkbox":
      return property.checkbox ? "Yes" : "No";

    case "email":
      return property.email || "";

    case "phone_number":
      return property.phone_number || "";

    case "url":
      return property.url || "";

    case "formula":
      if (!property.formula) return "";
      if (property.formula.type === "string") return property.formula.string || "";
      if (property.formula.type === "number") return property.formula.number?.toString() || "";
      if (property.formula.type === "boolean") return property.formula.boolean ? "Yes" : "No";
      if (property.formula.type === "date") return property.formula.date?.start ? formatDate(property.formula.date.start) : "";
      return "";

    case "rollup":
      if (property.rollup?.type === "array") {
        return property.rollup.array
          .map((item: any) => {
            if (item.type === "title") {
              return item.title.map((t: any) => t.plain_text).join("");
            }
            if (item.type === "rich_text") {
              return item.rich_text.map((t: any) => t.plain_text).join("");
            }
            return "";
          })
          .join(", ");
      }
      return "";

    default:
      return "";
  }
}

export async function getClients() {
  const url = `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${NOTION_API_KEY}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch clients from Notion`);
  }

  const data = await res.json();

  const clients = data.results.map((page: any) => {
    const properties = page.properties || {};
    const parsed: Record<string, string> = {};

    Object.entries(properties).forEach(([key, value]: any) => {
      parsed[key] = parseProperty(value);
    });

    return {
      id: page.id,
      ...parsed,
    };
  });

  return clients;
}