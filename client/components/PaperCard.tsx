import { Paper } from '@/types';
import { Download, Calendar, FileText } from 'lucide-react';
import { formatBytes } from '@/lib/utils';

interface PaperCardProps {
  paper: Paper;
  onView: (paper: Paper) => void;
}

export default function PaperCard({ paper, onView }: PaperCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-primary/10 rounded-lg">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="font-semibold text-gray-900">{paper.year}</span>
            {paper.shift && (
              <span className="px-2 py-0.5 text-xs bg-gray-100 rounded">
                {paper.shift}
              </span>
            )}
          </div>
          
          {paper.subject && (
            <p className="text-sm text-gray-600 mb-2">{paper.subject}</p>
          )}
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>{paper.language}</span>
            {paper.fileSize && <span>{formatBytes(paper.fileSize)}</span>}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onView(paper)}
            className="px-3 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary/5 transition-colors"
          >
            View
          </button>
          <a
            href={paper.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1"
          >
            <Download className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
