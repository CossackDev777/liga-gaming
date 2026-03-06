import DomainModal from '../Modal/DomainModal/domainModal';
import CloudflareModal from '../Modal/CloudflareModal/CloudflareModal';
import TenantModal from '../Modal/TenantModal/tenantModal';
import ConfirmCloseModal from '../Modal/ConfirmCloseModal';
import AddTenantStatusModal from '../Modal/TenantModal/addTenantStatusModal';
import PtTemplateModal from '../Modal/TenantModal/ptTemplateModal';
import BalanceModal from '../Modal/TenantModal/balanceModal';
import ThemeModal from '../Modal/ThemeModal/themeModal';
import WalletAdjustmentModal from '../Modal/WalletAdjustmentModal/WalletAdjustmentModal';
import CurrenciesManagementModal from '../Modal/CurrenciesManagementModal/CurrenciesManagementModal';
import AgentAddModal from '../Modal/AgentModal/agentAddModal';
import CreateBlacklistModal from '../Modal/Blacklist/CreateBlacklistModal';
import CreateKYCModal from '../Modal/KYC/CreateKYCModal';
import PtTemplateManagementModal from '../Modal/PtModal/ptTemplateManagementModal';
import MetaTagEditModal from '../Modal/AnnouncementCmsModal/MetaTagModal';
import LinkTagModal from '../Modal/AnnouncementCmsModal/LinktagModal';
import StructureDataEditModal from '../Modal/AnnouncementCmsModal/StructureDataEditModal';
import CustomScriptModal from '../Modal/AnnouncementCmsModal/CustomScriptModal';

const ModalsProvider = () => {
    return (
        <>
            <DomainModal />
            <CloudflareModal />
            <TenantModal />
            <ConfirmCloseModal />
            <AddTenantStatusModal />
            <PtTemplateModal />
            <BalanceModal />
            <PtTemplateManagementModal />
            <ThemeModal />
            <AgentAddModal />
            <WalletAdjustmentModal />
            <CurrenciesManagementModal />
            <CreateBlacklistModal />
            <CreateKYCModal />
            <MetaTagEditModal />
            <LinkTagModal />
            <StructureDataEditModal />
            <CustomScriptModal />
        </>
    );
};

export default ModalsProvider;
