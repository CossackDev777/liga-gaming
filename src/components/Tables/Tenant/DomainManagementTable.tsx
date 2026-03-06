'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { Button } from '../../ui/button';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import ConfirmDialog from '../../Dialog/ConfirmDialog';
import { fetchDomainDetail, handleDelete } from '@/data/api/Tenant/domainManagementTable';
import { Paginator } from 'primereact/paginator';
import { setDomainData, setMode } from '@/lib/store/slices/modalSlices/Tenant/domainModalSlice';
import { openModal as openDomainModal } from '@/lib/store/slices/modalSlices/Tenant/domainModalSlice';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { deleteDomain } from '@/lib/store/slices/tableSlices/Tenant/domainManagementTableSlice';

interface Props {
    tenantId: string;
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, pageSize: number) => void;
}

const domainPageOptions = [
    { key: 'domain', label: 'Domain' },
    { key: 'type', label: 'Type' },
    { key: 'code', label: 'Code' },
    { key: 'redirect', label: 'Redirect' },
    { key: 'countries', label: 'Countries' },
    { key: 'nsStatus', label: 'NS Status' },
];

export default function DomainManagement({
    tenantId,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: Props) {
    const dispatch = useDispatch();
    const { domains } = useSelector((state: RootState) => state.domainManagementTable);
    const T = useTranslations('domainManagement');

    const getTypeBadgeColor = (type: string) => {
        switch (type) {
            case 'tenant_domain':
                return 'bg-[#eeeaff] text-[#7206ff] hover:bg-[#eeeaff]';
            case 'affiliate_domain':
                return 'bg-[#ffe7d1] text-[#da6900] hover:bg-[#ffe7d1]';
            case 'agent_domain':
                return 'bg-[#ffe7f4] text-[#ff46dd] hover:bg-[#ffe7f4]';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
        domain: true,
        type: true,
        code: true,
        redirect: true,
        countries: true,
        ns1: true,
        ns2: true,
        nsStatus: true,
        action: true,
    });

    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="mx-auto h-4 w-4 cursor-pointer text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={domainPageOptions}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                    setShowDropdown={() => setShowDropdown(false)}
                />
            )}
        </div>
    );

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deletingDomain, setDeletingDomain] = useState<string | null>(null);

    const handleEditDomain = (domainId: string) => {
        fetchDomainDetail(tenantId, domainId)
            .then((details) => {
                if (!details) return;
                const m_details = {
                    ...details,
                    domain_id: domainId,
                };
                dispatch(setDomainData(m_details));
                dispatch(setMode('edit'));
                dispatch(openDomainModal());
            })
            .catch((error) => {
                console.log(error);
                toast.error(T('toast.domainFetchError'));
            });
    };

    const handleRequestDelete = (domain: string) => {
        setConfirmOpen(true);
        setDeletingDomain(domain);
    };

    const handleConfirmDelete = async () => {
        if (!deletingDomain) return;
        const success = await handleDelete(deletingDomain, tenantId);
        setConfirmOpen(false);
        setDeletingDomain(null);

        if (success) {
            toast.success(T('toast.domainDeleteSuccess'));
            dispatch(deleteDomain(deletingDomain));
        } else {
            toast.error(T('toast.domainDeleteError'));
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading domains...</p>
            </div>
        );
    }

    return (
        <div className="rounded-xl">
            <DataTable
                value={domains}
                dataKey="domain"
                tableStyle={{ minWidth: '60rem' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-t-[15px]"
                first={(currentPage - 1) * rowsPerPage}
                rows={rowsPerPage}
                totalRecords={totalCount}
                rowsPerPageOptions={[5, 10, 25]}
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={(currentPage - 1) * rowsPerPage}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                {checkedItems.domain && (
                    <Column field="domain" header="DOMAIN" bodyClassName="px-[15px]" />
                )}
                {checkedItems.type && (
                    <Column
                        field="type"
                        header="TYPE"
                        className="text-center"
                        headerStyle={{
                            textAlign: 'center',
                            justifyContent: 'center',
                            display: 'flex',
                        }}
                        body={(rowData) => (
                            <div
                                className={`${getTypeBadgeColor(rowData.type)} rounded-full text-center`}
                            >
                                {rowData.type && T(`domainType.${rowData.type}`)}
                            </div>
                        )}
                        bodyClassName="px-[15px]"
                    />
                )}
                {checkedItems.code && (
                    <Column
                        field="code"
                        header="DEFAULT AFFILIATE CODE"
                        bodyClassName="px-[15px]"
                    />
                )}
                {checkedItems.redirect && (
                    <Column field="redirect" header="REDIRECT URL" bodyClassName="px-[15px]" />
                )}
                {checkedItems.countries && (
                    <Column
                        field="countries"
                        header="ALLOWED COUNTRY"
                        body={(rowData) =>
                            Array.isArray(rowData.countries) ? (
                                <div>
                                    {rowData.countries.map((country: string, index: number) => (
                                        <li key={index}>{country}</li>
                                    ))}
                                </div>
                            ) : (
                                '—'
                            )
                        }
                        bodyClassName="px-[15px]"
                    />
                )}
                {(checkedItems.ns1 || checkedItems.ns2) && (
                    <Column
                        header="NS1 & NS2"
                        body={(rowData) => {
                            const nsElements = [];
                            if (checkedItems.ns1 && rowData.ns1)
                                nsElements.push(<div key="ns1">{rowData.ns1}</div>);
                            if (checkedItems.ns2 && rowData.ns2)
                                nsElements.push(<div key="ns2">{rowData.ns2}</div>);
                            return nsElements.length > 0 ? <div>{nsElements}</div> : null;
                        }}
                        bodyClassName="px-[15px]"
                    />
                )}
                {checkedItems.nsStatus && (
                    <Column
                        field="status"
                        header="NS STATUS"
                        headerStyle={{
                            textAlign: 'center',
                            justifyContent: 'center',
                            display: 'flex',
                        }}
                        body={(rowData) => (
                            <div className="flex items-center justify-center">
                                <span
                                    className={
                                        rowData.status === 'Active'
                                            ? 'rounded-full bg-[#E3FAEA] px-3 py-1 text-[12px] font-medium text-[#00A66F]'
                                            : 'rounded-full bg-[#FFEBD8] px-3 py-1 text-[12px] font-medium text-[#FF9C26]'
                                    }
                                >
                                    {rowData.status}
                                </span>
                            </div>
                        )}
                        bodyClassName="px-[15px]"
                    />
                )}
                <Column
                    field="action"
                    header="Action"
                    bodyClassName="px-[15px]"
                    body={(rowData) => (
                        <div className="flex items-center justify-center gap-2">
                            <Button
                                size="icon"
                                className="mr-2 h-8 w-8 bg-[#2463eb] text-white hover:bg-[#2463eb]/90"
                                onClick={() => handleEditDomain(rowData.domain_id)}
                            >
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8 bg-[#ff9500] text-white hover:bg-[#ff9500]/90"
                                onClick={() => handleRequestDelete(rowData.domain_id)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                />
                <Column
                    header={<TableEyeOptions />}
                    headerClassName="text-center"
                    className="text-center"
                    bodyClassName="px-[15px]"
                />
            </DataTable>
            <ConfirmDialog
                open={confirmOpen}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                message={T('message.confirmLetter')}
            />
        </div>
    );
}
