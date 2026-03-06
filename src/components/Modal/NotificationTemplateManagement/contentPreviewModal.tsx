"use client";

import React from "react";
import ModalWrapper from "@/components/Modal/ModalWrapper";
import { NotificationTemplate } from "@/data/mock/User/notificationTemplateData";

interface TemplateContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: NotificationTemplate | null;
}

export default function TemplateContentModal({
  isOpen,
  onClose,
  template,
}: TemplateContentModalProps) {
  if (!template) return null;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      closeButton={true}
      addClass="max-h-[90vh] overflow-hidden min-w-[720px]"
    >
      <div className="flex flex-col h-full">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Template Content
          </h2>
          <p className="text-sm text-gray-500">
            {template.template_code} • {template.language.toUpperCase()} • {template.channel.toUpperCase()}
          </p>
        </div>

        <div className="overflow-y-auto flex-1 -mr-2 pr-2">
          <div className="space-y-6">
            {template.subject && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Subject
                </label>
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-gray-900 font-medium">{template.subject}</p>
                </div>
              </div>
            )}

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Content
              </label>
              <div className="p-6 bg-gray-50 rounded-lg border border-gray-200 min-h-[300px]">
                {template.content_format === 'html' ? (
                  <div 
                    className="prose prose-sm max-w-none text-gray-900"
                    dangerouslySetInnerHTML={{ __html: template.content }}
                  />
                ) : template.content_format === 'markdown' ? (
                  <pre className="whitespace-pre-wrap font-mono text-sm text-gray-900 leading-relaxed">
                    {template.content}
                  </pre>
                ) : (
                  <p className="whitespace-pre-wrap text-gray-900 leading-relaxed">
                    {template.content}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}