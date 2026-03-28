'use client';

import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { Paper } from '@/types';

interface PDFViewerProps {
  paper: Paper | null;
  onClose: () => void;
}

export default function PDFViewer({ paper, onClose }: PDFViewerProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (paper) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [paper, onClose]);

  if (!paper) return null;

  // Google Drive supports /view -> /preview embedding.
  // For local mode we serve a direct `/api/files/:fileId` URL.
  const embedUrl = paper.driveLink.includes('drive.google.com')
    ? paper.driveLink.replace('/view', '/preview')
    : paper.driveLink;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="font-semibold text-gray-900">{paper.examName}</h3>
            <p className="text-sm text-gray-500">{paper.year} {paper.shift && `• ${paper.shift}`}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={paper.driveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <ExternalLink className="h-5 w-5" />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 bg-gray-100">
          <iframe
            src={embedUrl}
            className="w-full h-full"
            title="PDF Viewer"
          />
        </div>
      </div>
    </div>
  );
}
