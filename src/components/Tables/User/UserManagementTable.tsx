'use client';

import React, { FC, useState, useRef, useEffect } from 'react';
import { Eye, Settings, Wallet } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import UserWalletDialog from '@/components/Dialog/UserManagement/userWalletDialog';
import '@/styles/datatable-custom.css';
import { User } from '@/data/mock/User/userTableData';
import { Paginator } from 'primereact/paginator';
import * as Tooltip from '@radix-ui/react-tooltip';

const columns = [
    { key: 'username', label: 'Username' },
    { key: 'bankInfo', label: 'Bank Info' },
    { key: 'vipLevel', label: 'VIP Level' },
    { key: 'remarks', label: 'Remarks / Tags' },
    { key: 'riskLevel', label: 'Risk Level' },
    { key: 'balance', label: 'Balance & Currency' },
    { key: 'total', label: 'Total Deposit / Withdraw' },
    { key: 'winLoss', label: 'Win / Loss' },
    { key: 'phone', label: 'Phone Number' },
    { key: 'regTime', label: 'Registration Time' },
    { key: 'regDomain', label: 'Registration Domain' },
    { key: 'lastLogin', label: 'Last Login' },
    { key: 'email', label: 'Email Address' },
    { key: 'address', label: 'Address' },
    { key: 'referral', label: 'Referral' },
    { key: 'status', label: 'Status' },
    { key: 'ip', label: 'IP Info' },
    { key: 'action', label: 'Action' },
    { key: 'eye', label: '' },
];

interface UserManagementTableProps {
    users: User[];
    loading?: boolean;
    onUserUpdate?: (userId: string, updates: Partial<User>) => void;
    onUserSettings?: (user: User) => void;
    onUserEdit: (user: User) => void;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
}

interface TransformedUser {
    id: string;
    username: string;
    email: string;
    phone: string;
    address: string;
    bankInfo: string;
    status: string;
    vipLevel: string | number;
    tags: string[];
    remarks: string;
    riskLevel: string;
    balance: number;
    currency: string;
    totalDeposits: number;
    totalWithdraws: number;
    winLoss: {
        type: string;
        currency: string;
        amount: number;
    };
    regTime: string | number;
    lastLogin: string | number;
    regDomain: string;
    referral: string;
    ip: string;
    originalUser: User;
}

function transformUserData(user: User): TransformedUser {
    return {
        id: user.user_id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address,

        bankInfo: user.bank_info
            ? `${user.bank_info.bank_name} - ${user.bank_info.bank_account_name} (${user.bank_info.bank_account_number})`
            : '',
        status:
            user.status === 'ACTIVE'
                ? 'Active'
                : user.status === 'INACTIVE'
                  ? 'Inactive'
                  : 'Suspended',
        vipLevel: user.vip_level,
        tags: user.tags.map((tag) => tag.tag_name),
        remarks: user.remarks,
        riskLevel: user.risk_level,
        balance: user.wallet_balance ?? 0,
        currency: user.currency,
        totalDeposits: user.total_deposits ?? 0,
        totalWithdraws: user.total_withdrawals ?? 0,

        winLoss: {
            type: user.total_winloss >= 0 ? 'win' : 'loss',
            currency: user.currency,
            amount: Math.abs(user.total_winloss),
        },

        regTime: user.registration_time,
        regDomain: user.registration_domain,
        lastLogin: user.last_login_time,
        referral: user.referred_by ?? '',
        ip: user.registration_ip,
        originalUser: user,
    };
}

const UserManagementTable: FC<UserManagementTableProps> = ({
    users = [],
    loading = false,
    onUserSettings,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}) => {
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [walletDialogOpen, setWalletDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const transformedUsers = users.map(transformUserData);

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
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="mx-auto h-4 w-4 text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={columns}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

    const formatDateTime = (input: string | number) => {
        const date = new Date(input);
        return new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(date);
    };

    const renderActions = (rowData: TransformedUser) => {
        const handleSettingsClick = () => {
            if (onUserSettings) {
                onUserSettings(rowData.originalUser);
            }
        };

        return (
            <div className="flex gap-2">
                <button
                    onClick={handleSettingsClick}
                    className="flex h-[30px] cursor-pointer items-center justify-center gap-[10px] rounded-[7px] bg-[#2463EB] px-[10px] py-[6px] text-sm font-medium text-white transition-colors hover:bg-[#1e52d1]"
                >
                    <Settings size={16} className="stroke-white" />
                    Settings
                </button>
            </div>
        );
    };

    const renderTags = (tags: string[], rowId: string) => (
        <div className="flex flex-wrap justify-center gap-1">
            {tags.map((tag, index) => (
                <span
                    key={`${rowId}-tag-${index}`}
                    className="rounded-full bg-[rgba(102,154,200,0.20)] px-2 py-0.5 text-xs text-[#2463EB]"
                >
                    {tag}
                </span>
            ))}
        </div>
    );

    const renderBalance = (row: TransformedUser) => {
        const amount = row.balance;
        const currency = row.currency;

        const handleWalletClick = () => {
            setSelectedUser(row.originalUser);
            setWalletDialogOpen(true);
        };

        return (
            <div className="flex h-full w-full items-center justify-center gap-[26px]">
                <span className="text-sm leading-none font-medium">
                    {currency} {amount.toFixed(2)}
                </span>
                <button onClick={handleWalletClick}>
                    <Wallet size={20} className="stroke-[#2463EB]" />
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading users...</p>
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No users found.</p>
            </div>
        );
    }

    return (
        <Tooltip.Provider delayDuration={200}>
            <div className="rounded-[15px] bg-white text-center whitespace-nowrap">
                <DataTable
                    value={transformedUsers}
                    dataKey="id"
                    tableStyle={{ minWidth: '60rem' }}
                    rowClassName={() => 'h-14 border-b'}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    first={(currentPage - 1) * rowsPerPage}
                    rows={rowsPerPage}
                    totalRecords={totalCount}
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
                    {checkedItems.username && (
                        <Column
                            field="username"
                            header="Username"
                            sortable
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                        />
                    )}
                    {checkedItems.bankInfo && (
                        <Column
                            header="Bank Info"
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            body={(row: TransformedUser) => {
                                if (!row.originalUser.bank_info) {
                                    return <span>-</span>;
                                }
                                return (
                                    <Tooltip.Root>
                                        <Tooltip.Trigger asChild>
                                            <span className="cursor-help text-sm">
                                                {row.originalUser.bank_info.bank_account_number}
                                            </span>
                                        </Tooltip.Trigger>
                                        <Tooltip.Portal>
                                            <Tooltip.Content
                                                side="top"
                                                className="z-50 rounded bg-black px-3 py-2 text-xs text-white shadow-md"
                                                sideOffset={5}
                                            >
                                                <div className="whitespace-pre-line">
                                                    <strong>Bank:</strong>{' '}
                                                    {row.originalUser.bank_info.bank_name}
                                                    {'\n'}
                                                    <strong>Name:</strong>{' '}
                                                    {row.originalUser.bank_info.bank_account_name}
                                                    {'\n'}
                                                    <strong>Number:</strong>{' '}
                                                    {row.originalUser.bank_info.bank_account_number}
                                                </div>
                                                <Tooltip.Arrow className="fill-black" />
                                            </Tooltip.Content>
                                        </Tooltip.Portal>
                                    </Tooltip.Root>
                                );
                            }}
                        />
                    )}
                    {checkedItems.status && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Status"
                            sortable
                            body={(row: TransformedUser) => (
                                <span
                                    className={`rounded-full px-3 py-1 text-xs ${
                                        row.status === 'Active'
                                            ? 'bg-[#E3FAEA] text-[#00A66F]'
                                            : row.status === 'Inactive'
                                              ? 'bg-[#F3F4F6] text-[#6B7280]'
                                              : 'bg-[#FFEBD8] text-[#FF9C26]'
                                    }`}
                                >
                                    {row.status}
                                </span>
                            )}
                        />
                    )}
                    {checkedItems.vipLevel && (
                        <Column
                            field="vipLevel"
                            header="VIP Level"
                            sortable
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                        />
                    )}
                    {checkedItems.remarks && (
                        <Column
                            header="Tags"
                            body={(row: TransformedUser) => renderTags(row.tags, row.id)}
                            headerClassName="px-[20px] py-[15px] text-center"
                            bodyClassName="px-[20px] py-[15px] text-center"
                        />
                    )}
                    <Column
                        header="Risk Level"
                        body={(row: TransformedUser) => (
                            <span>{row.riskLevel?.toUpperCase() || '-'}</span>
                        )}
                        headerClassName="px-[20px] py-[15px] text-center"
                        bodyClassName="px-[20px] py-[15px] text-center"
                    />

                    {checkedItems.balance && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Balance & Currency"
                            sortable
                            body={(row: TransformedUser) => renderBalance(row)}
                        />
                    )}
                    {checkedItems.total && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Total Deposit / Withdraw"
                            body={(row: TransformedUser) => (
                                <div>
                                    <span>
                                        +{row.currency} {(row.totalDeposits ?? 0).toFixed(2)}
                                    </span>{' '}
                                    /{' '}
                                    <span>
                                        -{row.currency} {(row.totalWithdraws ?? 0).toFixed(2)}
                                    </span>
                                </div>
                            )}
                        />
                    )}
                    {checkedItems.winLoss && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Win/Loss Up-to-date"
                            body={(row: TransformedUser) => (
                                <span
                                    className={
                                        row.winLoss.type === 'win'
                                            ? 'text-green-600'
                                            : 'text-red-600'
                                    }
                                >
                                    {row.winLoss.type === 'win' ? '+' : '-'}
                                    {row.winLoss.currency} {row.winLoss.amount.toFixed(2)}
                                </span>
                            )}
                        />
                    )}
                    {checkedItems.phone && <Column field="phone" header="Phone Number" />}
                    {checkedItems.regTime && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Registration Time"
                            sortable
                            body={(row: TransformedUser) => formatDateTime(row.regTime)}
                        />
                    )}
                    {checkedItems.regDomain && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Registration Domain"
                            body={(row: TransformedUser) => row.originalUser.registration_domain}
                        />
                    )}
                    {checkedItems.lastLogin && (
                        <Column
                            sortable
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Last Login Time"
                            body={(row: TransformedUser) => formatDateTime(row.lastLogin)}
                        />
                    )}
                    {checkedItems.email && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Contact"
                            body={(row: TransformedUser) => (
                                <ul className="list-inside list-disc text-left text-sm">
                                    <li>{row.email}</li>
                                    <li>{row.phone}</li>
                                </ul>
                            )}
                        />
                    )}

                    {checkedItems.address && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            field="address"
                            header="Address"
                        />
                    )}
                    {checkedItems.referral && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Referral"
                            body={(row: TransformedUser) => {
                                return row.referral ? (
                                    <span className="rounded-full bg-[rgba(102,154,200,0.20)] px-2 py-0.5 text-xs text-[#2463EB]">
                                        {row.referral}
                                    </span>
                                ) : (
                                    <></>
                                );
                            }}
                        />
                    )}
                    {checkedItems.ip && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            field="ip"
                            header="IP INFO"
                        />
                    )}
                    {checkedItems.action && (
                        <Column
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                            header="Action"
                            body={renderActions}
                        />
                    )}

                    {checkedItems.eye && (
                        <Column
                            header={<TableEyeOptions />}
                            headerClassName="text-center px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                        />
                    )}
                </DataTable>
                {selectedUser && (
                    <UserWalletDialog
                        open={walletDialogOpen}
                        onClose={() => setWalletDialogOpen(false)}
                        user={selectedUser}
                    />
                )}
            </div>
        </Tooltip.Provider>
    );
};
export default UserManagementTable;
