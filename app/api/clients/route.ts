import { NextResponse } from "next/server";
import { getClients } from "@/lib/notion";

export async function GET() {
  try {
    const clients = await getClients();

    return NextResponse.json(clients);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load clients" },
      { status: 500 }
    );
  }
}