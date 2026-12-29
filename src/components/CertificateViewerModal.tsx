import React, { useEffect } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import type { BonafideMimeType } from '../types';
import { Button } from './ui';

interface CertificateViewerModalProps {
  open: boolean;
  title?: string;
  url: string | null;
  fileName: string;
  fileType: BonafideMimeType;
  fileSizeLabel?: string;
  onClose: () => void;
  onDownload?: () => void;
  downloading?: boolean;
}

export const CertificateViewerModal: React.FC<CertificateViewerModalProps> = ({
  open,
  title = 'Bonafide Certificate Preview',
  url,
  fileName,
  fileType,
  fileSizeLabel,
  onClose,
  onDownload,
  downloading = false,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !url) return null;

  const isPdf = fileType === 'application/pdf';
  const isRemote = url.startsWith('https://') || url.startsWith('http://');

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-viewer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] m3-modal-panel flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[var(--border-default)] bg-[var(--surface-secondary)] shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-soft-text)',
              }}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="cert-viewer-title"
                className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]"
              >
                {title}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] truncate font-mono">
                {fileName}
                {fileSizeLabel ? ` · ${fileSizeLabel}` : ''}
                {isPdf ? ' · PDF' : fileType === 'image/png' ? ' · PNG' : ' · JPEG'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors shrink-0"
            aria-label="Close certificate preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewer Surface */}
        <div className="flex-1 overflow-auto bg-[var(--bg-secondary)] p-4 sm:p-6 flex items-center justify-center min-h-[320px]">
          {isPdf ? (
            <div className="w-full h-[64vh] rounded-xl overflow-hidden border border-[var(--border-default)] bg-[var(--surface-primary)] flex flex-col">
              <iframe
                title={`Preview of ${fileName}`}
                src={url}
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <img
              src={url}
              alt={`Bonafide Certificate: ${fileName}`}
              className="max-w-full max-h-[68vh] object-contain rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-sm"
            />
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-default)] bg-[var(--surface-secondary)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            {isRemote && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-soft-text)' }}
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open in new tab</span>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onDownload && (
              <Button
                variant="primary"
                size="sm"
                loading={downloading}
                icon={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={onDownload}
              >
                {downloading ? 'Downloading...' : 'Download'}
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
