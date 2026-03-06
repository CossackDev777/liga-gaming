'use client';

import { useDispatch, useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { RootState } from '@/lib/store';
import { closeModal as closeConfirmModal } from '@/lib/store/slices/confirmCloseModalSlice';
import { closeModal as closeCloudflareModal } from '@/lib/store/slices/modalSlices/Tenant/cloudflareModalSlice';
import { closeModal as closeDomainModal } from '@/lib/store/slices/modalSlices/Tenant/domainModalSlice';
import { closeModal as closeTenantModal } from '@/lib/store/slices/modalSlices/Tenant/tenantModalSlice';
import { closeModal as closeThemeModal } from '@/lib/store/slices/modalSlices/Tenant/themeModalSlice';
import { closeModal as closeBalanceModal } from '@/lib/store/slices/modalSlices/Tenant/balanceModalSlice';
import { closeModal as closeRoleTemplateModal } from '@/lib/store/slices/modalSlices/User/roleTemplateModalSlice';
import { setMode as setDomainModalMode } from '@/lib/store/slices/modalSlices/Tenant/domainModalSlice';
import { setMode as setTenantModalMode } from '@/lib/store/slices/modalSlices/Tenant/tenantModalSlice';
import {
    setIsDirty as setTenantIsDirty,
    setIsOnBack as setTenantIsOnBack,
} from '@/lib/store/slices/modalSlices/Tenant/tenantConfigurationSlice';
import {
    closeModal as closeNotificationTemplateModal,
    setMode as setNotificationTemplateModalMode,
} from '@/lib/store/slices/modalSlices/User/notificationTemplateModalSlice';
import {
    setIsDirty as setThemeIsDirty,
    setIsOnBack as setThemeIsOnBack,
} from '@/lib/store/slices/modalSlices/Tenant/themeConfigurationSlice';
import {
    closeModal as closeUserModal,
    setMode as setUserModalMode,
} from '@/lib/store/slices/modalSlices/User/userModalSlice';
import {
    closeModal as closeAdminModal,
    setMode as setAdminModalMode,
} from '@/lib/store/slices/modalSlices/User/adminModalSlice';
import { closeModal as closePtTemplateManagementmodal } from '@/lib/store/slices/modalSlices/Tenant/ptTemplateManagementModalSlice';
import {
    closeModal as closeGatewayModal,
    setMode as setGatewayModalMode,
} from '@/lib/store/slices/modalSlices/Payment/gatewayModalSlice';
import { closeModal as closeAgentAddmodal } from '@/lib/store/slices/modalSlices/Tenant/agentAddModalSlice';
import { closeModal as closeGatewayConfigModal } from '@/lib/store/slices/modalSlices/Payment/gatewayConfigModalSlice';
import { closeModal as closeWalletAdjustmentModal } from '@/lib/store/slices/modalSlices/TransactionWallet/walletAdjustmentSlice';
import { closeModal as closeCurrenciesManagementModal } from '@/lib/store/slices/modalSlices/TransactionWallet/currenciesManagementSlice';
import { closeModal as closeNotificationPaymentModal } from '@/lib/store/slices/modalSlices/Payment/notificationPaymentModalSlice';
import { setMode as setNotificationPaymentModalMode } from '@/lib/store/slices/modalSlices/Payment/notificationPaymentModalSlice';
import { closeModal as closeReviewDepositModal } from '@/lib/store/slices/modalSlices/Payment/reviewDepositModalSlice';
import { closeModal as closeReviewWithdrawalModal } from '@/lib/store/slices/modalSlices/Payment/reviewWithdrawalModalSlice';
import {
    closeModal as closePaymentLogsModal,
    setMode as setPaymentLogsModalMode,
} from '@/lib/store/slices/modalSlices/Payment/paymentLogsModalSlice';
import {
    closeModal as closeDepositModal,
    setMode as setDepositModalMode,
} from '@/lib/store/slices/modalSlices/Payment/depositModalSlice';
import { closeModal as closeKYCModal } from '@/lib/store/slices/modalSlices/RiskFraud/kycModalSlice';
import { closeModal as closeBlacklistModal } from '@/lib/store/slices/modalSlices/RiskFraud/blacklistModalSlice';
import { closeModal as closeEditDepositModal } from '@/lib/store/slices/modalSlices/Payment/editDepositModalSlice';
import { closeModal as closeBankConfigModal } from '@/lib/store/slices/modalSlices/Payment/bankConfigModalSlice';
import { closeModal as closeBankManagementModal } from '@/lib/store/slices/modalSlices/Payment/bankManagementModalSlice';
import {
    closeModal as closelinkTagtModal,
    setDirty as setDirtyLinktag,
} from '@/lib/store/slices/modalSlices/AnnouncementCms/linkTagModalSlice';
import { closeModal as closeMetaTagModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/metaTagModalSlice';
import { closeModal as closePermissionTemplateModal } from '@/lib/store/slices/modalSlices/User/permissionTemplateModalSlice';
import { closeModal as closeEditGameConfigurationModal } from '@/lib/store/slices/modalSlices/Aggregator/editGameConfigurationModalSlice';
import { closeModal as closeStructureddataModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/structureDataModalSlice';
import { closeModal as closeCustomScriptModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/customScriptModalSlice';
import { backToList as backToGameProviderList } from '@/lib/store/slices/modalSlices/Aggregator/gameProviderFormSlice';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

const ConfirmCloseModal = () => {
    const dispatch = useDispatch();
    const t = useTranslations('ConfirmCloseModal');
    const { isOpen } = useSelector((state: RootState) => state.confirmCloseModal);
    const { closeConfirmedModal } = useSelector((state: RootState) => state.confirmCloseModal);

    const handleConfirm = async () => {
        switch (closeConfirmedModal) {
            case 'cloudflareManagementModal':
                dispatch(closeCloudflareModal());
                break;
            case 'domainManagementModal':
                dispatch(closeDomainModal());
                dispatch(setDomainModalMode('add'));
                break;
            case 'tenantManagementModal':
                dispatch(closeTenantModal());
                dispatch(setTenantModalMode('add'));
                break;
            case 'tenantConfiguration':
                dispatch(closeTenantModal());
                dispatch(setTenantIsDirty(false));
                dispatch(setTenantIsOnBack(true));
                break;
            case 'themeConfiguration':
                dispatch(closeThemeModal());
                dispatch(setThemeIsDirty(false));
                dispatch(setThemeIsOnBack(true));
                break;
            case 'themeModal':
                dispatch(closeThemeModal());
                break;
            case 'balanceModal':
                dispatch(closeBalanceModal());
                break;
            case 'userManagementModal':
                dispatch(closeUserModal());
                dispatch(setUserModalMode('add'));
                break;
            case 'adminManagementModal':
                dispatch(closeAdminModal());
                dispatch(setAdminModalMode('add'));
                break;
            case 'notificationTemplateModal':
                dispatch(closeNotificationTemplateModal());
                dispatch(setNotificationTemplateModalMode('add'));
                break;
            case 'ptTemplateManagementModal':
                dispatch(closePtTemplateManagementmodal());
                break;
            case 'gatewayModal':
                dispatch(closeGatewayModal());
                dispatch(setGatewayModalMode('add'));
                break;
            case 'gatewayConfigModal':
                dispatch(closeGatewayConfigModal());
                break;
            case 'walletAdjustmentModal':
                dispatch(closeWalletAdjustmentModal());
                break;
            case 'currenciesManagementModal':
                dispatch(closeCurrenciesManagementModal());
                break;
            case 'agentAddModal':
                dispatch(closeAgentAddmodal());
                break;
            case 'notificationPaymentModal':
                dispatch(closeNotificationPaymentModal());
                dispatch(setNotificationPaymentModalMode('add'));
                break;
            case 'paymentLogsModal':
                dispatch(closePaymentLogsModal());
                dispatch(setPaymentLogsModalMode('add'));
                break;
            case 'depositModal':
                dispatch(closeDepositModal());
                dispatch(setDepositModalMode('add'));
                break;
            case 'editDepositModal':
                dispatch(closeEditDepositModal());
                break;
            case 'bankConfigModal':
                dispatch(closeBankConfigModal());
                break;
            case 'bankManagementModal':
                dispatch(closeBankManagementModal());
                break;
            case 'kycModal':
                dispatch(closeKYCModal());
                break;
            case 'blacklistModal':
                dispatch(closeBlacklistModal());
                break;
            case 'linkTagModal':
                dispatch(closelinkTagtModal());
                dispatch(setDirtyLinktag(false));
                break;
            case 'metatagModal':
                dispatch(closeMetaTagModal());
                break;
            case 'reviewDepositModal':
                dispatch(closeReviewDepositModal());
                break;
            case 'reviewWithdrawalModal':
                dispatch(closeReviewWithdrawalModal());
                break;
            case 'editGameConfigurationModal':
                dispatch(closeEditGameConfigurationModal());
                break;
            case 'permissionTemplateModal':
                dispatch(closePermissionTemplateModal());

                break;
            case 'structureDataModal':
                dispatch(closeStructureddataModal());

                break;
            case 'customScriptModal':
                dispatch(closeCustomScriptModal());
                break;
            case 'gameProviderForm':
                dispatch(backToGameProviderList());
                break;
            case 'roleTemplateModal':
                dispatch(closeRoleTemplateModal());
                break;
            default:
                break;
        }
        dispatch(closeConfirmModal());
    };

    const cancelClose = async () => {
        dispatch(closeConfirmModal());
    };

    return (
        <ConfirmDialog
            open={isOpen}
            onConfirm={handleConfirm}
            onCancel={cancelClose}
            message={t('message')}
        />
    );
};

export default ConfirmCloseModal;
