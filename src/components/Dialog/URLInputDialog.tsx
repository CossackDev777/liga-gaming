import React, { useState } from "react";
import { X } from "lucide-react";
import ModalWrapper from "../Modal/ModalWrapper";

interface UrlInputDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (url: string) => void;
  title?: string;
  placeholder?: string;
}

const UrlInputDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Add Image URL",
  placeholder = "https://example.com/image.png"
}: UrlInputDialogProps) => {
  const [url, setUrl] = useState("");
  const [previewError, setPreviewError] = useState(false);
  const [isValidUrl, setIsValidUrl] = useState(false);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    setPreviewError(false);
    
    try {
      new URL(newUrl);
      setIsValidUrl(true);
    } catch {
      setIsValidUrl(false);
    }
  };

  const handleConfirm = () => {
    if (url && isValidUrl) {
      onConfirm(url);
      setUrl("");
      setPreviewError(false);
      setIsValidUrl(false);
      onClose();
    }
  };

  const handleClose = () => {
    setUrl("");
    setPreviewError(false);
    setIsValidUrl(false);
    onClose();
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={handleClose}
      addClass="max-w-md"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        <button
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image URL
          </label>
          <input
            type="url"
            value={url}
            onChange={handleUrlChange}
            placeholder={placeholder}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        {url && (
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-2">Preview:</div>
            {isValidUrl && !previewError ? (
              <img
                src={url}
                alt="Preview"
                className="max-w-full max-h-32 mx-auto object-contain"
                onError={() => setPreviewError(true)}
                onLoad={() => setPreviewError(false)}
              />
            ) : (
              <div className="flex items-center justify-center h-20 text-gray-400 border-2 border-dashed border-gray-200 rounded">
                <div className="text-center">
                  <div>🖼️</div>
                  <div className="text-xs mt-1">
                    {!isValidUrl ? "Invalid URL" : "Failed to load image"}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!url || !isValidUrl || previewError}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Add Image
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
};

export default UrlInputDialog;