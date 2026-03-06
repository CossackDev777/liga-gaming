'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

const GatewayConfigurationPage = dynamic(
    () => import('@/components/Payment/gatewayConfiguration/page'),
    { loading: () => <div>Loading...</div> },
);
const GatewayManagement = dynamic(() => import('@/components/Payment/gatewayManagement/page'), {
    loading: () => <div>Loading...</div>,
});
const NotificationPage = dynamic(() => import('@/components/Payment/notification/page'), {
    loading: () => <div>Loading...</div>,
});
const PaymentLogs = dynamic(() => import('@/components/Payment/paymentLogs/page'), {
    loading: () => <div>Loading...</div>,
});
const PaymentSettingsPage = dynamic(() => import('@/components/Payment/settings/page'), {
    loading: () => <div>Loading...</div>,
});
const BankBookManagement = dynamic(() => import('@/components/Payment/bankBookManagement/page'), {
    loading: () => <div>Loading...</div>,
});
const WithdrawalRequestPage = dynamic(() => import('@/components/Payment/withdrawalRequest/page'), {
    loading: () => <div>Loading...</div>,
});
const DepositWithdrawalReportsPage = dynamic(
    () => import('@/components/Payment/depositAndWithdrawalReports/page'),
    { loading: () => <div>Loading...</div> },
);
const DepositRequestPage = dynamic(() => import('@/components/Payment/depositRequest/page'), {
    loading: () => <div>Loading...</div>,
});
const BankConfigurationPage = dynamic(() => import('@/components/Payment/bankConfiguration/page'), {
    loading: () => <div>Loading...</div>,
});
const BankManagement = dynamic(() => import('@/components/Payment/bankManagement/page'), {
    loading: () => <div>Loading...</div>,
});

const pageMap = {
    gatewayManagement: GatewayManagement,
    gatewayConfiguration: GatewayConfigurationPage,
    notification: NotificationPage,
    paymentLogs: PaymentLogs,
    settings: PaymentSettingsPage,
    bankBookManagement: BankBookManagement,
    withdrawalRequest: WithdrawalRequestPage,
    depositAndWithdrawalReports: DepositWithdrawalReportsPage,
    depositRequest: DepositRequestPage,
    bankConfiguration: BankConfigurationPage,
    bankManagement: BankManagement,
} as const;

export default function PaymentSlugPage() {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
}
