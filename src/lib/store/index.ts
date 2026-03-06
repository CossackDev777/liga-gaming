import { configureStore } from '@reduxjs/toolkit';
import cloudflareModalReducer from './slices/modalSlices/Tenant/cloudflareModalSlice';
import domainModalReducer from './slices/modalSlices/Tenant/domainModalSlice';
import walletAdjustmentReducer from './slices/modalSlices/TransactionWallet/walletAdjustmentSlice';
import currenciesManagementReducer from './slices/modalSlices/TransactionWallet/currenciesManagementSlice';
import tenantModalReducer from './slices/modalSlices/Tenant/tenantModalSlice';
import tenantConfigurationReducer from './slices/modalSlices/Tenant/tenantConfigurationSlice';
import themeConfigurationReducer from './slices/modalSlices/Tenant/themeConfigurationSlice';
import confirmCloseModalReducer from './slices/confirmCloseModalSlice';
import tenantManagementTableReducer from './slices/tableSlices/Tenant/tenantManagementTableSlice';
import filterReducer from './slices/filterSlice';
import addTenantStatusModalReducer from './slices/modalSlices/Tenant/addTenantStatusModalSlice';
import ptTemplateModalReducer from './slices/modalSlices/Tenant/ptTemplateModalSlice';
import ptTemplateManagementModalReducer from './slices/modalSlices/Tenant/ptTemplateManagementModalSlice';
import balanceModalReducer from './slices/modalSlices/Tenant/balanceModalSlice';
import notificationTemplateModalReducer from './slices/modalSlices/User/notificationTemplateModalSlice';
import userModalReducer from './slices/modalSlices/User/userModalSlice';
import themeManagementTableReducer from './slices/tableSlices/Tenant/themeManagementTableSlice';
import domainManagementTableReducer from './slices/tableSlices/Tenant/domainManagementTableSlice';
import userTableReducer from './slices/tableSlices/User/userManagementTableSlice';
import sessionTableReducer from './slices/tableSlices/User/sessionManagementTableSlice';
import adminModalReducer from './slices/modalSlices/User/adminModalSlice';
import themeModalReducer from './slices/modalSlices/Tenant/themeModalSlice';
import adminTableReducer from './slices/tableSlices/User/adminManagementTableSlice';
import adminSessionReducer from './slices/tableSlices/User/adminSessionTableSlice';
import notificationTemplateReducer from './slices/tableSlices/User/notificationTemplateSlice';
import permissionConfigurationReducer from './slices/tableSlices/User/permissionConfigurationTableSlice';
import permissionTemplateReducer from './slices/tableSlices/User/permissionTemplateTableSlice';
import roleTemplateReducer from './slices/tableSlices/User/roleTemplateTableSlice';
import permissionConfigurationModalReducer from './slices/modalSlices/User/permissionModalSlice';
import permissionTemplateModalReducer from './slices/modalSlices/User/permissionTemplateModalSlice';
import roleTemplateModalReducer from './slices/modalSlices/User/roleTemplateModalSlice';
import ptManagementTableReducer from './slices/tableSlices/Tenant/ptManagementTableSlice';
import agentManagementTableReducer from './slices/tableSlices/Tenant/agentManagementTableSlice';
import tenantSettingsReducer from './slices/modalSlices/Tenant/tenantSettingsSlice';
import gatewayReducer from './slices/tableSlices/Payment/gatewayManagementTableSlice';
import gatewayModalReducer from './slices/modalSlices/Payment/gatewayModalSlice';
import gatewayConfigSliceReducer from './slices/tableSlices/Payment/gatewayConfigTableSlice';
import agentAddModalReducer from './slices/modalSlices/Tenant/agentAddModalSlice';
import agentConfigurationReducer from './slices/modalSlices/Tenant/agentConfigurationSlice';
import gatewayConfigModalReducer from './slices/modalSlices/Payment/gatewayConfigModalSlice';
import notificationPaymentSliceReducer from './slices/tableSlices/Payment/notificationPaymentSlice';
import notificationPaymentModalSliceReducer from './slices/modalSlices/Payment/notificationPaymentModalSlice';
import paymentLogsReducer from './slices/tableSlices/Payment/paymentLogsTableSlice';
import paymentLogsModalSliceReducer from './slices/modalSlices/Payment/paymentLogsModalSlice';
import paymentConfigSliceReducer from './slices/tableSlices/Payment/paymentConfigSlice';
import paymentConfigModalSliceReducer from './slices/modalSlices/Payment/paymentConfigModalSlice';
import bankBookRecordSliceReducer from './slices/tableSlices/Payment/bankBookRecordTableSlice';
import bankBookEntriesSliceReducer from './slices/tableSlices/Payment/bankBookEntriesTableSlice';
import withdrawalRequestSliceReducer from './slices/tableSlices/Payment/withdrawalRequestTableSlice';
import withdrawalReportsSliceReducer from './slices/tableSlices/Payment/withdrawalReportsTableSlice';
import depositRequestSliceReducer from './slices/tableSlices/Payment/depositRequestTableSlice';
import depositModalReducer from './slices/modalSlices/Payment/depositModalSlice';
import depositReportsSliceReducer from './slices/tableSlices/Payment/depositReportsTableSlice';
import editDepositModalSliceReducer from './slices/modalSlices/Payment/editDepositModalSlice';
import announementManagementTableReducer from './slices/tableSlices/AnnouncementCms/announcementManagementSlice';
import fixcontentManagementTableReducer from './slices/tableSlices/AnnouncementCms/cmsManagement/fixContentSlice';
import affiliateReportTableReducer from './slices/tableSlices/Affiliate/Report/affiliateReportTableSlice';
import vipSystemConfigurationTableReducer from './slices/tableSlices/AnnouncementCms/vipSystemConfigurationSlice';
import bankConfigTableSliceReducer from './slices/tableSlices/Payment/bankConfigTableSlice';
import bankConfigModalSliceReducer from './slices/modalSlices/Payment/bankConfigModalSlice';
import bankManagementTableReducer from './slices/tableSlices/Payment/bankManagementTableSlice';
import bankManagementModalSliceReducer from './slices/modalSlices/Payment/bankManagementModalSlice';
import blacklistModalReducer from './slices/modalSlices/RiskFraud/blacklistModalSlice';
import kycModalReducer from './slices/modalSlices/RiskFraud/kycModalSlice';
import reviewDepositModalSliceReducer from './slices/modalSlices/Payment/reviewDepositModalSlice';
import paymentModalReducer from './slices/modalSlices/AnnouncementCms/paymentModalSlice';
import metaTagModalReducer from './slices/modalSlices/AnnouncementCms/metaTagModalSlice';
import linkTagModalReducer from '@/lib/store/slices/modalSlices/AnnouncementCms/linkTagModalSlice';
import customScriptModalReducer from './slices/modalSlices/AnnouncementCms/customScriptModalSlice';
import editGameConfigurationModalSliceReducer from './slices/modalSlices/Aggregator/editGameConfigurationModalSlice';
import individualGamesTableSliceReducer from './slices/tableSlices/Aggregator/individualGamesTableSlice';
import reviewWithdrawalModalSliceReducer from './slices/modalSlices/Payment/reviewWithdrawalModalSlice';
import structureDataModalReducer from './slices/modalSlices/AnnouncementCms/structureDataModalSlice';
import gameProvidersTableSliceReducer from './slices/tableSlices/Aggregator/gameProvidersTableSlice';
import gameProviderFormSliceReducer from './slices/modalSlices/Aggregator/gameProviderFormSlice';

const store = configureStore({
    reducer: {
        cloudflareModal: cloudflareModalReducer,
        domainModal: domainModalReducer,
        walletAdjustmentModal: walletAdjustmentReducer,
        currenciesManagementModal: currenciesManagementReducer,
        tenantModal: tenantModalReducer,
        tenantConfiguration: tenantConfigurationReducer,
        themeConfiguration: themeConfigurationReducer,
        confirmCloseModal: confirmCloseModalReducer,
        filters: filterReducer,
        tenantManagementTable: tenantManagementTableReducer,
        addTenantStatusModal: addTenantStatusModalReducer,
        ptTemplateModal: ptTemplateModalReducer,
        ptTemplateManagementModal: ptTemplateManagementModalReducer,
        balanceModal: balanceModalReducer,
        themeModal: themeModalReducer,
        userModal: userModalReducer,
        domainManagementTable: domainManagementTableReducer,
        userTable: userTableReducer,
        sessionTable: sessionTableReducer,
        adminModal: adminModalReducer,
        adminTable: adminTableReducer,
        adminSessions: adminSessionReducer,
        notificationTemplateModal: notificationTemplateModalReducer,
        notificationTemplate: notificationTemplateReducer,
        themeManagementTable: themeManagementTableReducer,
        permissionManagement: permissionConfigurationReducer,
        permissionTemplate: permissionTemplateReducer,
        roleTemplate: roleTemplateReducer,
        permissionConfigurationModal: permissionConfigurationModalReducer,
        permissionTemplateModal: permissionTemplateModalReducer,
        roleTemplateModal: roleTemplateModalReducer,
        tenantSettings: tenantSettingsReducer,
        ptManagementTable: ptManagementTableReducer,
        gateway: gatewayReducer,
        gatewayModal: gatewayModalReducer,
        agentManagementTable: agentManagementTableReducer,
        agentAddModal: agentAddModalReducer,
        agentConfiguration: agentConfigurationReducer,
        gatewayConfig: gatewayConfigSliceReducer,
        gatewayConfigModal: gatewayConfigModalReducer,
        notificationPayment: notificationPaymentSliceReducer,
        notificationPaymentModal: notificationPaymentModalSliceReducer,
        paymentLogs: paymentLogsReducer,
        paymentLogsModal: paymentLogsModalSliceReducer,
        paymentConfig: paymentConfigSliceReducer,
        paymentConfigModal: paymentConfigModalSliceReducer,
        bankBookRecord: bankBookRecordSliceReducer,
        bankBookEntries: bankBookEntriesSliceReducer,
        announementManagementTable: announementManagementTableReducer,
        fixcontentManagementTable: fixcontentManagementTableReducer,
        vipSystemConfigurationTable: vipSystemConfigurationTableReducer,
        affiliateReportTable: affiliateReportTableReducer,
        withdrawalRequest: withdrawalRequestSliceReducer,
        withdrawalReports: withdrawalReportsSliceReducer,
        depositRequest: depositRequestSliceReducer,
        depositModal: depositModalReducer,
        depositReports: depositReportsSliceReducer,
        editDepositModal: editDepositModalSliceReducer,
        bankConfig: bankConfigTableSliceReducer,
        bankConfigModal: bankConfigModalSliceReducer,
        bankManagement: bankManagementTableReducer,
        bankManagementModal: bankManagementModalSliceReducer,
        blacklistModal: blacklistModalReducer,
        kycModal: kycModalReducer,
        reviewDepositModal: reviewDepositModalSliceReducer,
        paymentModal: paymentModalReducer,
        metaTagModal: metaTagModalReducer,
        linkTagModal: linkTagModalReducer,
        customScriptModal: customScriptModalReducer,
        editGameConfigurationModal: editGameConfigurationModalSliceReducer,
        individualGamesTable: individualGamesTableSliceReducer,
        reviewWithdrawalModal: reviewWithdrawalModalSliceReducer,
        structureDataModal: structureDataModalReducer,
        gameProvidersTable: gameProvidersTableSliceReducer,
        gameProviderForm: gameProviderFormSliceReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
