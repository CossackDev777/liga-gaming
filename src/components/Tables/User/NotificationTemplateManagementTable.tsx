'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { toast } from 'react-toastify';
import DeleteConfirmationDialog from '@/components/Dialog/DeleteConfirmationDialog';
import { deleteNotificationTemplate } from '@/data/api/User/notificationTemplateApi';
import { StatusBadge } from '@/components/StatusBadge';
import { useDispatch } from 'react-redux';
import { deleteTemplate } from '@/lib/store/slices/tableSlices/User/notificationTemplateSlice';

import { NotificationTemplate } from '@/data/api/User/notificationTemplateApi';
import { Paginator } from 'primereact/paginator';
import { formatChannel, formatContentFormat } from '@/utils/textFormattingUtil';
import { getMockAdmins } from '@/data/mock/User/adminTableData';
import TemplateContentModal from '@/components/Modal/NotificationTemplateManagement/contentPreviewModal';

const columns = [
  { key: 'templateCode', label: 'Template Code' },
  { key: 'status', label: 'Status' },
  { key: 'language', label: 'Language' },
  { key: 'channel', label: 'Channel' },
  { key: 'category', label: 'Category' },
  { key: 'subject', label: 'Subject' },
  { key: 'contentPreview', label: 'Content Preview' },
  { key: 'format', label: 'Format' },
  { key: 'variables', label: 'Variables' },
  { key: 'createdTime', label: 'Created Time' },
  { key: 'createdBy', label: 'Created By' },
  { key: 'emailAddress', label: 'Email Address' },
  { key: 'actions', label: 'Actions' },
  { key: 'eye', label: '' },
];

interface NotificationTemplateTableProps {
  templates: NotificationTemplate[];
  loading?: boolean;
  currentPage: number;
  totalCount: number;
  rowsPerPage: number;
  tenantId: string;
  onPageChange: (newPage: number, rowsPerPage: number) => void;
  onEditTemplate?: (template: NotificationTemplate) => void;
}

interface TransformedTemplate {
  id: string;
  templateCode: string;
  status: string;
  language: string;
  channel: string;
  category: string;
  subject: string;
  content: string;
  contentFormat: string;
  variables: Record<string, string>;
  createdTime: number;
  createdBy: string;
  tenantId: string;
  originalTemplate: NotificationTemplate;
  isInvalid: boolean;
}

function transformTemplateData(
  template: NotificationTemplate,
  tenantId: string,
): TransformedTemplate {
  if (!template || !template.template_id) {
    console.error('Invalid template data:', template);
    return {
      id: '',
      templateCode: '',
      status: 'INACTIVE',
      language: '',
      channel: 'email' as const,
      category: '',
      subject: '',
      content: '',
      contentFormat: '',
      variables: {},
      createdTime: Date.now(),
      createdBy: '',
      tenantId: tenantId,
      originalTemplate: template || ({} as NotificationTemplate),
      isInvalid: true,
    };
  }

  return {
    id: template.template_id,
    templateCode: template.template_code || '',
    status: template.is_active ? 'ACTIVE' : 'INACTIVE',
    language: (template.language || '').toUpperCase(),
    channel: template.channel || 'email',
    category: (template.category || '').toUpperCase(),
    subject: template.subject || '',
    content: template.content || '',
    contentFormat: (template.content_format || '').toUpperCase(),
    variables: template.variables || {},
    createdTime: template.created_at
      ? template.created_at > 10000000000
        ? template.created_at
        : template.created_at * 1000
      : Date.now(),
    createdBy: template.created_by || '',
    tenantId: tenantId,
    originalTemplate: template,
    isInvalid: false,
  };
}

function getAdminEmail(adminId: string, tenantId: string): string {
  try {
    const admins = getMockAdmins(tenantId);

    const admin = admins.find((a) => a.admin_id === adminId);
    if (admin) {
      return admin.contact.email;
    }

    const adminByUsername = admins.find((a) => a.username === adminId);
    if (adminByUsername) {
      return adminByUsername.contact.email;
    }

    console.warn(`Admin not found: ${adminId}`);
    return '';
  } catch (error) {
    console.error('Error looking up admin email:', error);
    return '';
  }
}

export default function NotificationTemplateTable({
  templates = [],
  loading = false,
  currentPage,
  totalCount,
  rowsPerPage,
  tenantId,
  onPageChange,
  onEditTemplate,
}: NotificationTemplateTableProps) {
  const dispatch = useDispatch();
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
    Object.fromEntries(columns.map((col) => [col.key, true])),
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const first = (currentPage - 1) * rowsPerPage;

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<NotificationTemplate | null>(null);

  const [showContentModal, setShowContentModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);

  const transformedTemplates = templates
    .filter((template) => template && template.template_id)
    .map((template) => transformTemplateData(template, tenantId))
    .filter((item) => !item.isInvalid);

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
        <ViewColumnOption options={columns} checkedItems={checkedItems} onToggle={toggleOption} />
      )}
    </div>
  );

  const formatDateTime = (input: number) => {
    if (!input) return '-';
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

  const renderStatus = (status: string) => {
    return <StatusBadge status={status} />;
  };

  const renderChannel = (channel: string) => {
    return <span className="text-sm">{formatChannel(channel)}</span>;
  };

  const renderContentPreview = (row: TransformedTemplate) => {
    const content = row.content || '';

    return (
      <div className="flex items-center">
        {content.length > 0 && (
          <button
            onClick={() => {
              setSelectedTemplate(row.originalTemplate);
              setShowContentModal(true);
            }}
            className="text-sm text-[#2463EB] underline hover:text-[#1d4ed8]"
            title="View full content"
          >
            View more
          </button>
        )}
      </div>
    );
  };

  const renderFormat = (format: string) => {
    return <span className="text-sm">{formatContentFormat(format)}</span>;
  };

  const renderVariables = (variables: Record<string, string>) => {
    const variableKeys = Object.keys(variables);
    const displayCount = 2;

    return (
      <div className="text-sm">
        {variableKeys.slice(0, displayCount).map((key) => (
          <div key={key} className="text-xs text-gray-600">
            <span>{`{{${key}}}`}</span>
          </div>
        ))}
        {variableKeys.length > displayCount && (
          <span className="text-xs text-gray-400">+{variableKeys.length - displayCount} more</span>
        )}
      </div>
    );
  };

  const renderCreatedBy = (createdBy: string) => {
    return <span className="text-sm text-gray-600">@{createdBy}</span>;
  };

  const renderEmailAddress = (row: TransformedTemplate) => {
    const email = getAdminEmail(row.createdBy, row.tenantId);

    if (!email) {
      return <span className="text-sm text-gray-400 italic">No email found</span>;
    }

    return <span className="text-sm text-gray-600">{email}</span>;
  };

  const renderActionButtons = (row: TransformedTemplate) => {
    const handleEditClick = () => {
      onEditTemplate?.(row.originalTemplate);
    };

    const handleDeleteClick = () => {
      setTemplateToDelete(row.originalTemplate);
      setShowDeleteDialog(true);
    };

    return (
      <div className="flex items-center justify-center gap-[6px]">
        <button
          onClick={handleEditClick}
          className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
          title="Edit Template"
        >
          <Edit size={16} className="stroke-white" />
        </button>

        <button
          onClick={handleDeleteClick}
          className="flex items-center justify-center rounded-[7px] bg-[#EC6D62] p-[6px_10px] transition-colors hover:bg-[#dc2626]"
          title="Delete Template"
        >
          <Trash2 size={16} className="stroke-white" />
        </button>
      </div>
    );
  };

  const handleDeleteTemplate = async () => {
    if (!templateToDelete) return;

    setShowDeleteDialog(false);

    const deletingToast = toast.loading('Deleting template...');

    try {
      await deleteNotificationTemplate(tenantId, templateToDelete.template_id);

      toast.update(deletingToast, {
        render: `Template "${templateToDelete.template_code}" deleted successfully`,
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });

      dispatch(deleteTemplate(templateToDelete.template_id));
    } catch (error) {
      console.error('Error deleting template:', error);

      toast.update(deletingToast, {
        render:
          error instanceof Error ? error.message : 'Failed to delete template. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
      });
    } finally {
      setTemplateToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setTemplateToDelete(null);
  };

  const handleCloseContentModal = () => {
    setShowContentModal(false);
    setSelectedTemplate(null);
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Loading templates...</p>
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
    <>
      <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
        <DataTable
          value={transformedTemplates}
          dataKey="id"
          tableStyle={{ minWidth: '80rem' }}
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
          {checkedItems.templateCode && (
            <Column
              field="templateCode"
              header="Template Code"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => <span>{row.templateCode}</span>}
            />
          )}
          {checkedItems.status && (
            <Column
              header="Status"
              field="status"
              sortable
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => renderStatus(row.status)}
            />
          )}
          {checkedItems.language && (
            <Column
              field="language"
              header="Language"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
            />
          )}
          {checkedItems.channel && (
            <Column
              header="Channel"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => renderChannel(row.channel)}
            />
          )}
          {checkedItems.category && (
            <Column
              field="category"
              header="Category"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => (
                <span className="text-sm capitalize">{row.category.toLowerCase()}</span>
              )}
            />
          )}
          {checkedItems.subject && (
            <Column
              field="subject"
              header="Subject"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => (
                <span className="text-sm">{row.originalTemplate.subject || '-'}</span>
              )}
            />
          )}
          {checkedItems.contentPreview && (
            <Column
              header="Content Preview"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={renderContentPreview}
            />
          )}
          {checkedItems.format && (
            <Column
              field="contentFormat"
              header="Format"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => renderFormat(row.contentFormat)}
            />
          )}
          {checkedItems.variables && (
            <Column
              header="Variables"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => renderVariables(row.variables)}
            />
          )}
          {checkedItems.createdTime && (
            <Column
              header="Created Time"
              field="createdTime"
              sortable
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => formatDateTime(row.createdTime)}
            />
          )}
          {checkedItems.createdBy && (
            <Column
              header="Created By"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={(row: TransformedTemplate) => renderCreatedBy(row.createdBy)}
            />
          )}
          {checkedItems.emailAddress && (
            <Column
              header="Email Address"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={renderEmailAddress}
            />
          )}
          {checkedItems.actions && (
            <Column
              header="Actions"
              headerClassName="py-[15px]"
              bodyClassName="py-[15px]"
              body={renderActionButtons}
            />
          )}

          {checkedItems.eye && (
            <Column
              header={<TableEyeOptions />}
              headerClassName="text-center py-[15px]"
              bodyClassName="py-[15px]"
            />
          )}
        </DataTable>

        <DeleteConfirmationDialog
          open={showDeleteDialog}
          onConfirm={handleDeleteTemplate}
          onCancel={handleCancelDelete}
          title="Are you sure you want to delete this notification template?"
          description="This action cannot be undone."
        />
      </div>

      <TemplateContentModal
        isOpen={showContentModal}
        onClose={handleCloseContentModal}
        template={selectedTemplate}
      />
    </>
  );
}
