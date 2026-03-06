'use client';

import React from 'react';
import { Edit, Trash2, Check, X, ClipboardList, Loader2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { NotificationTemplateResponse } from '@/types/paymentTypes';

interface NotificationPaymentTableProps {
    templates: NotificationTemplateResponse[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    tenantId: string | null;
    deletingTemplateId?: string | null;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onViewTemplate?: (template: NotificationTemplateResponse) => void;
    onEditTemplate?: (template: NotificationTemplateResponse) => void;
    onDeleteTemplate?: (template: NotificationTemplateResponse) => void;
}

interface TransformedTemplate {
    id: string;
    templateName: string;
    templateCode: string;
    eventType: string;
    channel: string;
    language: string;
    subject: string;
    isActive: boolean;
    createdAt: number;
    createdBy: string;
    tenantId: string;
    originalTemplate: NotificationTemplateResponse;
    isInvalid: boolean;
}

function transformTemplateData(
    template: NotificationTemplateResponse,
    tenantId: string,
): TransformedTemplate {
    if (!template || !template.template_id) {
        console.error('Invalid template data:', template);
        return {
            id: '',
            templateName: '',
            templateCode: '',
            eventType: '',
            channel: '',
            language: '',
            subject: '',
            isActive: false,
            createdAt: 0,
            createdBy: '',
            tenantId: tenantId,
            originalTemplate: template || ({} as NotificationTemplateResponse),
            isInvalid: true,
        };
    }

    return {
        id: template.template_id,
        templateName: template.template_name || '',
        templateCode: template.template_code || '',
        eventType: template.event_type || '',
        channel: template.channel || '',
        language: template.language || '',
        subject: template.subject || '',
        isActive: template.is_active,
        createdAt: template.created_at,
        createdBy: template.created_by || '',
        tenantId: tenantId,
        originalTemplate: template,
        isInvalid: false,
    };
}

export default function NotificationPaymentTable({
    templates = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    tenantId,
    deletingTemplateId,
    onPageChange,
    onViewTemplate,
    onEditTemplate,
    onDeleteTemplate,
}: NotificationPaymentTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const transformedTemplates = templates
        .filter((template) => template && template.template_id)
        .map((template) => transformTemplateData(template, tenantId || ''))
        .filter((item) => !item.isInvalid);

    const renderTemplateName = (row: TransformedTemplate) => {
        return (
            <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{row.templateName}</span>
                <span className="mt-1 inline-flex w-fit items-center rounded bg-[#669AC833] px-2 py-0.5 text-xs font-medium text-[#2463EB]">
                    {row.templateCode}
                </span>
            </div>
        );
    };

    const renderEventType = (row: TransformedTemplate) => {
        const eventTypeLabels: Record<string, string> = {
            DEPOSIT_APPROVED: 'Deposit Approved',
            DEPOSIT_REJECTED: 'Deposit Rejected',
            WITHDRAWAL_APPROVED: 'Withdrawal Approved',
            WITHDRAWAL_REJECTED: 'Withdrawal Rejected',
            RECEIPT_UPLOADED: 'Receipt Uploaded',
            MANUAL_APPROVAL_REQUIRED: 'Manual Approval Required',
            DISPUTE_OPENED: 'Dispute Opened',
            DISPUTE_RESOLVED: 'Dispute Resolved',
        };

        return (
            <span className="text-sm text-gray-900">
                {eventTypeLabels[row.eventType] || row.eventType}
            </span>
        );
    };

    const renderChannel = (row: TransformedTemplate) => {
        const channelDisplay: Record<string, string> = {
            EMAIL: 'Email',
            SMS: 'SMS',
            PUSH: 'Push',
            IN_APP: 'In-App',
        };

        return (
            <span className="text-sm text-gray-900">
                {channelDisplay[row.channel] || row.channel}
            </span>
        );
    };

    const renderLanguage = (row: TransformedTemplate) => {
        const languageDisplay: Record<string, string> = {
            'en-US': 'EN',
            'zh-CN': 'CN',
            'th-TH': 'TH',
            'es-ES': 'ES',
            'fr-FR': 'FR',
        };

        return (
            <span className="text-sm text-gray-900">
                {languageDisplay[row.language] || row.language}
            </span>
        );
    };

    const renderSubject = (row: TransformedTemplate) => {
        if (!row.subject) {
            return <span className="text-sm text-gray-400">No subject</span>;
        }

        const breakSubjectIntoLines = (text: string) => {
            const words = text.split(' ');
            const lines = [];
            let currentLine = '';

            for (const word of words) {
                if (currentLine.length + word.length + 1 <= 30) {
                    currentLine += (currentLine ? ' ' : '') + word;
                } else {
                    if (currentLine) lines.push(currentLine);
                    currentLine = word;
                }
            }
            if (currentLine) lines.push(currentLine);

            return lines;
        };

        const lines = breakSubjectIntoLines(row.subject);

        return (
            <div className="text-sm text-gray-900">
                {lines.map((line, index) => (
                    <div key={index}>{line}</div>
                ))}
            </div>
        );
    };

    const renderStatus = (row: TransformedTemplate) => {
        return (
            <div className="flex justify-center">
                {row.isActive ? (
                    <Check className="h-5 w-5 text-green-600" />
                ) : (
                    <X className="h-5 w-5 text-red-600" />
                )}
            </div>
        );
    };

    const renderCreatedAt = (row: TransformedTemplate) => {
        if (!row.createdAt) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        const date = new Date(row.createdAt * 1000);
        const formattedDate = date.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        });

        return <span className="text-sm text-gray-900">{formattedDate}</span>;
    };

    const renderCreatedBy = (row: TransformedTemplate) => {
        return <span className="text-sm text-gray-900">{row.createdBy || '-'}</span>;
    };

    const renderActions = (row: TransformedTemplate) => {
        const isDeleting = deletingTemplateId === row.id;

        const handleViewClick = () => {
            if (onViewTemplate && !isDeleting) {
                onViewTemplate(row.originalTemplate);
            }
        };

        const handleEditClick = () => {
            if (onEditTemplate && !isDeleting) {
                onEditTemplate(row.originalTemplate);
            }
        };

        const handleDeleteClick = () => {
            if (onDeleteTemplate && !isDeleting) {
                onDeleteTemplate(row.originalTemplate);
            }
        };

        return (
            <div className="flex justify-center gap-2">
                <button
                    onClick={handleViewClick}
                    disabled={isDeleting}
                    className={`flex items-center justify-center rounded-[7px] p-[6px_10px] transition-colors ${
                        isDeleting
                            ? 'cursor-not-allowed bg-gray-300'
                            : 'bg-[#61C454] hover:bg-[#52a844]'
                    }`}
                    title="View Template Details"
                >
                    <ClipboardList size={16} className="stroke-white" />
                </button>

                <button
                    onClick={handleEditClick}
                    disabled={isDeleting}
                    className={`flex items-center justify-center rounded-[7px] p-[6px_10px] transition-colors ${
                        isDeleting
                            ? 'cursor-not-allowed bg-gray-300'
                            : 'bg-[#2463EB] hover:bg-[#1d4ed8]'
                    }`}
                    title="Edit Template"
                >
                    <Edit size={16} className="stroke-white" />
                </button>

                <button
                    onClick={handleDeleteClick}
                    disabled={isDeleting}
                    className={`flex min-w-[38px] items-center justify-center rounded-[7px] p-[6px_10px] transition-colors ${
                        isDeleting
                            ? 'cursor-not-allowed bg-gray-400'
                            : 'bg-[#DC2626] hover:bg-[#B91C1C]'
                    }`}
                    title={isDeleting ? 'Deleting...' : 'Delete Template'}
                >
                    {isDeleting ? (
                        <Loader2 size={16} className="animate-spin stroke-white" />
                    ) : (
                        <Trash2 size={16} className="stroke-white" />
                    )}
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading notification templates...</p>
            </div>
        );
    }

    if (templates.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No notification templates found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={transformedTemplates}
                dataKey="id"
                tableStyle={{ minWidth: '100rem' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={first}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                <Column
                    header="Template Name"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderTemplateName}
                />

                <Column
                    header="Event Type"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderEventType}
                />

                <Column
                    header="Channel"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderChannel}
                />

                <Column
                    header="Language"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderLanguage}
                />

                <Column
                    header="Subject"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderSubject}
                />

                <Column
                    header="Status"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderStatus}
                />

                <Column
                    header="Created At"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderCreatedAt}
                />

                <Column
                    header="Created By"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderCreatedBy}
                />

                <Column
                    header="Actions"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderActions}
                />
            </DataTable>
        </div>
    );
}
