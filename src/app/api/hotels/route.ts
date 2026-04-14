import { NextResponse } from "next/server";
import { readHotels } from "@/lib/data";

export async function GET() {
  try {
    const hotels = await readHotels();
    return NextResponse.json(hotels);
  } catch (error) {
    console.error("Failed to read hotels:", error);
    return NextResponse.json(
      { error: "Failed to read hotels" },
      { status: 500 }
    );
  }
}
