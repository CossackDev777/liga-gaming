import { getMockGatewayConfigs, mockTenantCurrencies } from '@/data/mock/Payment/gatewayConfigData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const searchParams = req.nextUrl.searchParams;

  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('page_size') || '20');
  const statusFilter = searchParams.get('status');
  const currencyFilter = searchParams.get('currency');
  const searchQuery = searchParams.get('search');

  try {
    if (page < 1) {
      return NextResponse.json(
        { error: 'Page must be greater than 0', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    if (pageSize < 1 || pageSize > 100) {
      return NextResponse.json(
        { error: 'Page size must be between 1 and 100', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    if (statusFilter && !['configured', 'not_configured', 'all'].includes(statusFilter)) {
      return NextResponse.json(
        { error: 'Invalid status filter. Must be configured, not_configured, or all', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    if (currencyFilter) {
      const allCurrencies = [...mockTenantCurrencies.fiat, ...mockTenantCurrencies.crypto];
      if (!allCurrencies.includes(currencyFilter)) {
        return NextResponse.json(
          { error: 'Invalid currency code format', error_code: 'INVALID_CURRENCY' },
          { status: 400 }
        );
      }
    }

    if (searchQuery && searchQuery.length < 3) {
      return NextResponse.json(
        { error: 'Search query must be at least 3 characters', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    let gatewayConfigs = getMockGatewayConfigs(tenantId);

    const tenantCurrencies = [...mockTenantCurrencies.fiat, ...mockTenantCurrencies.crypto];
    gatewayConfigs = gatewayConfigs.filter(config => tenantCurrencies.includes(config.currency));

    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'configured') {
        gatewayConfigs = gatewayConfigs.filter(config => config.tenant_config !== null);
      } else if (statusFilter === 'not_configured') {
        gatewayConfigs = gatewayConfigs.filter(config => config.tenant_config === null);
      }
    }

    if (currencyFilter) {
      gatewayConfigs = gatewayConfigs.filter(config => config.currency === currencyFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      gatewayConfigs = gatewayConfigs.filter(config => 
        config.gateway_name.toLowerCase().includes(query) ||
        config.gateway_code.toLowerCase().includes(query)
      );
    }

    gatewayConfigs.sort((a, b) => {
      if (a.tenant_config && !b.tenant_config) return -1;
      if (!a.tenant_config && b.tenant_config) return 1;
      
      if (a.tenant_config && b.tenant_config) {
        return a.tenant_config.display_order - b.tenant_config.display_order;
      }
      
      return a.gateway_name.localeCompare(b.gateway_name);
    });

    const totalCount = gatewayConfigs.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedConfigs = gatewayConfigs.slice(startIndex, endIndex);

    const response = {
      gateway_configs: paginatedConfigs,
      page,
      page_size: pageSize,
      total_count: totalCount,
      total_pages: totalPages,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching gateway configurations:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}