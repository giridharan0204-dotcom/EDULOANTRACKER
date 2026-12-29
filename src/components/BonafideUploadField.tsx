import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileImage,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type { BonafideMimeType } from '../types';
import {
  BONAFIDE_ACCEPT_ATTR,
  formatFileSize,
  resolveBonafideMimeType,
  validateBonafideFile,
} from '../lib/validation';
import { Button } from './ui';
import { CertificateViewerModal } from './CertificateViewerModal';

interface BonafideUploadFieldProps {
  file: File | null;
  error?: string;
  disabled?: boolean;
  uploadProgress?: number | null;
  onFileChange: (file: File | null) => void;
  onValidationError: (msg: string | undefined) => void;
}

export const BonafideUploadField: React.FC<BonafideUploadFieldProps> = ({
  file,
  error,
  disabled = false,
  uploadProgress = null,
  onFileChange,
  onValidationError,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  const mimeType: BonafideMimeType | null = file ? resolveBonafideMimeType(file) : null;
  const isImage = mimeType === 'image/jpeg' || mimeType === 'image/png';
  const isPdf = mimeType === 'application/pdf';

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleSelectedFile = (candidate: File | null | undefined) => {
    if (!candidate) return;
    const result = validateBonafideFile(candidate);
    if (!result.valid) {
      onValidationError(result.error);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      return;
    }
    onValidationError(undefined);
    onFileChange(candidate);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    handleSelectedFile(selected);
    // Reset value so re-selecting the exact same file still fires onChange
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      handleSelectedFile(dropped);
    }
  };

  const openFilePicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleRemove = () => {
    if (disabled) return;
    onFileChange(null);
    onValidationError(undefined);
    setViewerOpen(false);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="bonafide-upload-input"
          className="block text-xs font-semibold text-[var(--text-secondary)]"
        >
          Bonafide Certificate <span className="text-[#EF4444]">*</span>
        </label>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          PDF, JPG, JPEG, PNG · Max 5 MB
        </span>
      </div>

      <input
        ref={inputRef}
        id="bonafide-upload-input"
        type="file"
        accept={BONAFIDE_ACCEPT_ATTR}
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
        aria-describedby={error ? 'bonafide-upload-error' : 'bonafide-upload-hint'}
      />

      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="rounded-2xl border-2 border-dashed p-6 sm:p-7 text-center transition-colors"
          style={{
            borderColor: error
              ? 'var(--semantic-error-border)'
              : isDragging
                ? 'var(--accent)'
                : 'var(--border-default)',
            backgroundColor: error
              ? 'var(--semantic-error-soft)'
              : isDragging
                ? 'var(--accent-soft)'
                : 'var(--surface-secondary)',
          }}
        >
          <div
            className="w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto mb-3"
            style={{
              backgroundColor: error
                ? 'var(--surface-primary)'
                : isDragging
                  ? 'var(--surface-primary)'
                  : 'var(--accent-soft)',
              borderColor: error
                ? 'var(--semantic-error-border)'
                : 'var(--accent-border)',
              color: error ? 'var(--semantic-error-text)' : 'var(--accent-soft-text)',
            }}
          >
            <UploadCloud className="w-6 h-6" aria-hidden="true" />
          </div>

          <p className="font-display text-sm font-bold text-[var(--text-primary)]">
            {isDragging ? 'Drop your certificate here' : 'Drag & drop your Bonafide Certificate'}
          </p>
          <p
            id="bonafide-upload-hint"
            className="mt-1 text-xs text-[var(--text-secondary)] max-w-md mx-auto"
          >
            Upload an official Bonafide Certificate issued by your college or university to verify your enrollment.
          </p>

          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={disabled}
              onClick={openFilePicker}
              className="min-h-[48px] sm:min-h-[40px]"
            >
              Browse Files
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="rounded-2xl border p-4 transition-colors bg-[var(--surface-secondary)]"
          style={{
            borderColor: isDragging
              ? 'var(--accent)'
              : error
                ? 'var(--semantic-error-border)'
                : 'var(--border-default)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Preview Thumbnail / File Type Icon */}
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              disabled={!previewUrl}
              aria-label={`Preview ${file.name}`}
              className="w-full sm:w-24 h-28 sm:h-20 rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden shrink-0 flex items-center justify-center group focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              {isImage && previewUrl ? (
                <img
                  src={previewUrl}
                  alt={`Preview of ${file.name}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              ) : isPdf ? (
                <div className="flex flex-col items-center justify-center gap-1 text-[var(--semantic-error-text)]">
                  <FileText className="w-7 h-7" aria-hidden="true" />
                  <span className="text-[10px] font-mono font-bold tracking-wide">PDF</span>
                </div>
              ) : (
                <FileImage className="w-7 h-7 text-[var(--text-muted)]" aria-hidden="true" />
              )}
            </button>

            {/* File Metadata */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--semantic-success-text)' }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {file.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                    {isPdf ? 'PDF Document' : mimeType === 'image/png' ? 'PNG Image' : 'JPEG Image'} ·{' '}
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={!previewUrl}
                  onClick={() => setViewerOpen(true)}
                  icon={<Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                  className="min-h-[44px] sm:min-h-[34px]"
                >
                  Preview
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  onClick={openFilePicker}
                  icon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
                  className="min-h-[44px] sm:min-h-[34px]"
                >
                  Replace
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={handleRemove}
                  icon={<Trash2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  className="min-h-[44px] sm:min-h-[34px] text-[var(--semantic-error-text)] hover:bg-[var(--semantic-error-soft)]"
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>

          {/* Upload Progress Bar */}
          {uploadProgress !== null && (
            <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  {uploadProgress >= 100
                    ? 'Certificate uploaded securely'
                    : 'Uploading Bonafide Certificate to Firebase Storage...'}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                  {Math.min(100, Math.max(0, Math.round(uploadProgress)))}%
                </span>
              </div>
              <div
                className="w-full h-2 rounded-full bg-[var(--surface-primary)] border border-[var(--border-default)] overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round(uploadProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Bonafide Certificate upload progress"
              >
                <div
                  className="h-full transition-all duration-200 rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, uploadProgress))}%`,
                    backgroundColor:
                      uploadProgress >= 100 ? 'var(--semantic-success-text)' : 'var(--accent)',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          id="bonafide-upload-error"
          role="alert"
          className="flex items-start gap-2 text-xs font-medium mt-1.5"
          style={{ color: 'var(--semantic-error-text)' }}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {previewUrl && mimeType && (
        <CertificateViewerModal
          open={viewerOpen}
          title="Selected Bonafide Certificate"
          url={previewUrl}
          fileName={file?.name || 'bonafide-certificate'}
          fileType={mimeType}
          fileSizeLabel={file ? formatFileSize(file.size) : undefined}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </div>
  );
};
