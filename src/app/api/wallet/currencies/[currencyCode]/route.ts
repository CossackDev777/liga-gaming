import { NextResponse } from "next/server";

export async function PUT() {
  try {
    const response = {
      message: "Currency configuration updated successfully",
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).substring(2, 10)}`,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error updating currency:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "Server error",
      },
      { status: 500 },
    );
  }
}
