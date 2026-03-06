"use client";

import React, { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/Avatar/UserAvatar";
import { StatusBadge } from "@/components/StatusBadge";
import { ToggleSwitch } from "@/components/ToggleSwitch";

export interface DetailsPageActions {
  onEdit?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
  onStatusToggle?: (isActive: boolean) => void;
  customActions?: ReactNode;
}

export interface DetailsPageEntity {
  id: string;
  name: string;
  email?: string;
  status: string;
  avatarUrl?: string;
}

interface DetailsPageWrapperProps {
  title: string;
  editTitle?: string;
  entity: DetailsPageEntity;
  isEditing: boolean;
  isSaving?: boolean;
  error?: string | null;
  actions: DetailsPageActions;
  showAvatar?: boolean;
  showDeleteButton?: boolean;
  deleteButtonText?: string;
  children: ReactNode;
  className?: string;
}

export default function DetailsPageWrapper({
  title,
  editTitle,
  entity,
  isEditing,
  isSaving = false,
  error,
  actions,
  showAvatar = true,
  showDeleteButton = true,
  deleteButtonText = "Delete",
  children,
  className = "",
}: DetailsPageWrapperProps) {
  const displayTitle = isEditing ? (editTitle || `Edit ${title}`) : title;

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    actions.onDelete?.();
  };

  return (
    <div
      className={`w-full max-w-[1408px] mx-auto ${className}`}
      style={{
        borderRadius: "16px",
        background: "#FFF",
        boxShadow: "0px 2px 90px 10px rgba(0, 0, 0, 0.05)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center px-8 border-b border-gray-200 rounded-t-[16px]"
        style={{
          width: "100%",
          height: "80px",
          flexShrink: 0,
          background:
            "linear-gradient(90deg, #95B6FD -2.8%, #6193FF 100.06%)",
        }}
      >
        <h2 className="text-xl font-semibold text-white">{displayTitle}</h2>
      </div>

      {/* Content */}
      <div className="min-h-[500px] p-8">
        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Entity Info Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            {/* Avatar (conditionally rendered) */}
            {showAvatar && (
              <UserAvatar
                name={entity.name}
                avatarUrl={entity.avatarUrl}
                size={64}
                className="text-xl font-semibold"
              />
            )}

            <div>
              <h3 className="text-lg font-medium text-black">{entity.name}</h3>
              {entity.email && (
                <p className="text-sm text-gray-500">{entity.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isEditing ? (
              <StatusBadge status={entity.status} />
            ) : (
              actions.onStatusToggle && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">Status</span>
                  <ToggleSwitch
                    enabled={entity.status === 'ACTIVE'}
                    onChange={(isActive) => actions.onStatusToggle?.(isActive)}
                    label="Active"
                  />
                </div>
              )
            )}

            <div className="flex items-center gap-2">
              {showDeleteButton && isEditing && actions.onDelete && (
                <Button
                  variant="outline"
                  onClick={handleDeleteClick}
                  className="flex h-10 py-[9px] px-[15px] justify-center items-center gap-[5px] rounded-[8px] bg-[#FFE4E2] border-none text-red-600 hover:bg-[#FFD0CD]"
                  disabled={isSaving}
                >
                  <Trash2 size={16} />
                  {deleteButtonText}
                </Button>
              )}

              {actions.customActions}

              {!isEditing ? (
                actions.onEdit && (
                  <Button
                    onClick={actions.onEdit}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-700 text-white"
                  >
                    Edit
                  </Button>
                )
              ) : (
                <div className="flex gap-2">
                  {actions.onCancel && (
                    <Button
                      variant="outline"
                      onClick={actions.onCancel}
                      className="px-4 py-2 text-[#757575] bg-[#EEE] hover:bg-[#E0E0E0] border-[#EEE]"
                      disabled={isSaving}
                    >
                      Discard
                    </Button>
                  )}
                  {actions.onSave && (
                    <Button
                      onClick={actions.onSave}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-700 text-white"
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save"}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">{children}</div>
      </div>
    </div>
  );
}