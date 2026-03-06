export interface PaymentIcon {
    id: string;
    label: string;
    iconUrl: string;
    fileKey: string;
    tenant_id: string;
}

export interface UpdatePaymentIconParams {
    tenant_id?: string;
    label: string;
    icon?: File;
}
