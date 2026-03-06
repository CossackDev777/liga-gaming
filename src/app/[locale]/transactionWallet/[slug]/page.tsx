'use client';

import { lazy } from 'react';
import { notFound, useParams } from 'next/navigation';

const WalletAdjustmentPage = lazy(
  () => import('@/components/TransactionWallet/walletAdjustment/page'),
);
const TransactionManagementPage = lazy(
  () => import('@/components/TransactionWallet/transactionManagement/page'),
);
const TenantWalletManagementPage = lazy(
  () => import('@/components/TransactionWallet/tenantWalletManagement/page'),
);
const CurrenciesPage = lazy(() => import('@/components/TransactionWallet/currencies/page'));
const AdminWalletOperationPage = lazy(
  () => import('@/components/TransactionWallet/adminWalletOperation/page'),
);

const pageMap = {
  walletAdjustment: WalletAdjustmentPage,
  currencies: CurrenciesPage,
  transactionManagement: TransactionManagementPage,
  tenantWalletManagement: TenantWalletManagementPage,
  adminWalletOperation: AdminWalletOperationPage,
} as const;

export default function UsersSlugPage() {
  const { slug } = useParams<{ slug: keyof typeof pageMap }>();
  const PageComponent = pageMap[slug];

  if (!PageComponent) {
    notFound();
  }

  return <PageComponent />;
}
