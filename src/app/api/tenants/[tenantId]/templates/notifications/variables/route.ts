import { NextRequest, NextResponse } from 'next/server';
import {
  getMockNotificationVariables,
  NotificationVariables,
  NotificationVariable,
} from '@/data/mock/User/notificationTemplateData';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  await params;
  const searchParams = req.nextUrl.searchParams;

  const category = searchParams.get('category') || undefined;
  const query = searchParams.get('query') || '';

  let variables: NotificationVariables | Partial<NotificationVariables> =
    getMockNotificationVariables();

  // Apply category filter
  if (category && ['user', 'system', 'context'].includes(category)) {
    const categoryKey = category as keyof NotificationVariables;
    variables = {
      [category]: variables[categoryKey],
    } as Partial<NotificationVariables>;
  }

  // Apply search filter (minimum 2 characters)
  if (query && query.length >= 2) {
    const searchLower = query.toLowerCase();
    const filteredVariables: Partial<NotificationVariables> = {};

    Object.entries(variables).forEach(([categoryKey, categoryVariables]) => {
      const filtered: Record<string, NotificationVariable> = {};

      if (categoryVariables) {
        Object.entries(categoryVariables as Record<string, NotificationVariable>).forEach(
          ([variableName, variableData]) => {
            const nameMatch = variableName.toLowerCase().includes(searchLower);
            const descriptionMatch = variableData.description.toLowerCase().includes(searchLower);

            if (nameMatch || descriptionMatch) {
              filtered[variableName] = variableData;
            }
          },
        );

        if (Object.keys(filtered).length > 0) {
          filteredVariables[categoryKey as keyof NotificationVariables] = filtered;
        }
      }
    });

    variables = filteredVariables;
  }

  return NextResponse.json({
    variables,
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-vars-${Math.random().toString(36).slice(2)}`,
  });
}
