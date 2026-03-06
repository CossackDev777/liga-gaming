import { Audit } from '@/types/auditTypes';
import { Eye } from 'lucide-react';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';
import { useEffect, useRef, useState } from 'react';
import ViewColumnOption from '../../ViewOption/viewColumnOption';

interface Props {
    audits: Audit[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
}

export default function AuditLogsTable({
    audits,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: Props) {
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
        logId: true,
        eventType: true,
        operator: true,
        before: true,
        after: true,
        reason: true,
        ipAddress: true,
        createdTime: true,
    });

    const agentPageOptions = [
        { key: 'logId', label: 'Log ID' },
        { key: 'eventType', label: 'Event Type' },
        { key: 'operator', label: 'Operator' },
        { key: 'before', label: 'Before' },
        { key: 'after', label: 'After' },
        { key: 'reason', label: 'Reason' },
        { key: 'ipAddress', label: 'IP Address & User Agent' },
        { key: 'createdTime', label: 'Created Time' },
    ];

    const [showDropdown, setShowDropdown] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);
    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="auto items-right flex h-4 w-4 cursor-pointer text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={agentPageOptions}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );
    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading Audit Logs...</p>
            </div>
        );
    }
    if (audits.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No tenants found.</p>
            </div>
        );
    }
    return (
        <DataTable
            value={audits}
            dataKey="id"
            rowClassName={() => 'h-14 border-b w-full'}
            className="custom-td-padding custom-pagination overflow-hidden rounded-xl text-left"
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
            {checkedItems['logId'] && <Column field="id" header="LOG ID" />}
            {checkedItems['eventType'] && <Column field="event_type" header="EVENT TYPE" />}
            {checkedItems['operator'] && (
                <Column
                    field="operator"
                    header="OPERATOR"
                    body={(row: Audit) => (
                        <div>
                            <div>ID: {row.operator_id}</div>
                            <div>Name: {row.operator_name}</div>
                        </div>
                    )}
                />
            )}
            {checkedItems['before'] && (
                <Column
                    field="before"
                    header="BEFORE"
                    body={(row: Audit) => (
                        <>
                            {Object.entries(row.before).map(([key, val]) => (
                                <div key={key}>
                                    <span>{key}: </span>
                                    <span>{String(val)}</span>
                                </div>
                            ))}
                        </>
                    )}
                />
            )}
            {checkedItems['after'] && (
                <Column
                    field="after"
                    header="AFTER"
                    body={(row: Audit) => (
                        <>
                            {Object.entries(row.after).map(([key, val]) => (
                                <div key={key}>
                                    <span>{key}: </span>
                                    <span>{String(val)}</span>
                                </div>
                            ))}
                        </>
                    )}
                />
            )}
            {checkedItems['ipAddress'] && (
                <Column
                    field="ip_address"
                    header="IP ADDRESS & USER AGENT"
                    body={(row: Audit) => (
                        <div>
                            <div>IP: {row.ip_address}</div>
                            <div>Agent: {row.user_agent}</div>
                        </div>
                    )}
                />
            )}
            {checkedItems['createdTime'] && (
                <Column
                    field="created_at"
                    header="CREATED TIME"
                    body={(row) => {
                        const date = new Date(row.created_at * 1000);
                        const formattedDate = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}, ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
                        return formattedDate;
                    }}
                />
            )}
            <Column
                header={
                    <div className="items-left justify-space-between flex gap-2">
                        <TableEyeOptions />
                    </div>
                }
            ></Column>
        </DataTable>
    );
}
