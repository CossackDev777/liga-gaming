import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ currencyCode: string }> },
) {
  try {
    const { currencyCode } = await params;
    const body = await request.json();

    // Mock validation
    if (!currencyCode) {
      return NextResponse.json(
        {
          error: "CURRENCY_NOT_FOUND",
          message: "Currency not found",
        },
        { status: 404 },
      );
    }

    if (!body.status) {
      return NextResponse.json(
        {
          error: "INVALID_REQUEST",
          message: "Status is required",
        },
        { status: 400 },
      );
    }

    const validStatuses = ["ACTIVE", "INACTIVE"];
    if (!validStatuses.includes(body.status)) {
      return NextResponse.json(
        {
          error: "INVALID_STATUS_TRANSITION",
          message: "Invalid status value",
        },
        { status: 400 },
      );
    }

    const response = {
      message: "Currency status changed successfully",
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).substring(2, 10)}`,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error updating currency status:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "Server error",
      },
      { status: 500 },
    );
  }
}
