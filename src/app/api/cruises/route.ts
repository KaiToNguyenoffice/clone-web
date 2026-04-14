import { NextResponse } from "next/server";
import { readCruises } from "@/lib/data";

export async function GET() {
  try {
    const cruises = await readCruises();
    return NextResponse.json(cruises);
  } catch (error) {
    console.error("Failed to read cruises:", error);
    return NextResponse.json(
      { error: "Failed to read cruises" },
      { status: 500 }
    );
  }
}
