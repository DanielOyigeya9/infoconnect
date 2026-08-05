import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.BITLABS_APP_TOKEN;

  if (!token) {
    return NextResponse.json(
      { error: "BitLabs App Token is missing." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    token,
  });
}