import Link from 'next/link';
import { FileText, Building2 } from 'lucide-react';
import { Exam } from '@/types';
import { getCategoryColor } from '@/lib/utils';

interface ExamCardProps {
  exam: Exam;
}

export default function ExamCard({ exam }: ExamCardProps) {
  return (
    <Link href={`/${exam.slug}`}>
      <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-primary/50 transition-all duration-200 h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 line-clamp-1">{exam.shortName || exam.name}</h3>
              <p className="text-sm text-gray-500">{exam.authority}</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-600 line-clamp-2 mb-4">{exam.description}</p>

        <div className="flex items-center justify-between">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(exam.category)}`}>
            {exam.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </span>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <FileText className="h-4 w-4" />
            <span>{exam.totalPapers} papers</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
