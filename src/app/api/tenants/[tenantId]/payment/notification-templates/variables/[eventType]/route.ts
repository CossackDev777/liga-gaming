import {
  paymentEventTypes,
  getEventTypeVariables,
} from '@/data/mock/Payment/notificationPaymentData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; eventType: string }> },
) {
  const { eventType } = await params;

  try {
    // Validate event type
    const validEventTypes = paymentEventTypes.map((et) => et.event_type);
    if (!validEventTypes.includes(eventType)) {
      return NextResponse.json(
        { error: 'Event type not found', error_code: 'INVALID_EVENT_TYPE' },
        { status: 404 },
      );
    }

    // Get variables for the event type
    let variables = getEventTypeVariables(eventType);

    // If no specific variables defined for this event type, use default variables
    if (variables.length === 0) {
      variables = [
        {
          name: 'transaction_id',
          type: 'string',
          description: 'Unique transaction identifier',
          example: 'TXN-123456789',
          category: 'transaction',
        },
        {
          name: 'amount',
          type: 'number',
          description: 'Transaction amount',
          example: '100.00',
          category: 'transaction',
        },
        {
          name: 'currency',
          type: 'string',
          description: 'Currency code',
          example: 'USD',
          category: 'transaction',
        },
        {
          name: 'user_name',
          type: 'string',
          description: 'Player username',
          example: 'john_doe',
          category: 'user',
        },
        {
          name: 'company_name',
          type: 'string',
          description: 'Tenant company name',
          example: 'Gaming Platform Ltd',
          category: 'tenant',
        },
      ];
    }

    const response = {
      event_type: eventType,
      variables: variables,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching template variables:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
