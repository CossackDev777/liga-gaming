'use client';

import { createContext, useContext, useEffect, ReactNode, useRef } from 'react';

type TenantContextType = {
    tenantId: string;
};

const TenantContext = createContext<TenantContextType | undefined>(undefined);

type TenantProviderProps = {
    children: ReactNode;
    tenantId: string;
};

export const TenantProvider = ({ children, tenantId }: TenantProviderProps) => {
    const hasSet = useRef(false);

    useEffect(() => {
        if (hasSet.current) {
            return;
        }

        localStorage.setItem('tenantId', tenantId);
        hasSet.current = true;
    }, [tenantId]);

    return <TenantContext.Provider value={{ tenantId }}>{children}</TenantContext.Provider>;
};

export const useTenant = () => {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error('useTenant must be used within TenantProvider');
    }
    return context;
};
