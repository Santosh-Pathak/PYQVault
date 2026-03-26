'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { examsApi, papersApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import PaperCard from '@/components/PaperCard';
import EmptyState from '@/components/EmptyState';
import PDFViewer from '@/components/PDFViewer';
import { useState } from 'react';
import { Paper } from '@/types';
import { ArrowLeft, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function YearPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.exam as string;
  const year = parseInt(params.year as string);
  
  const [viewingPaper, setViewingPaper] = useState<Paper | null>(null);

  const { data: examData, isLoading: examLoading } = useQuery({
    queryKey: ['exam', slug],
    queryFn: async () => {
      const response = await examsApi.getBySlug(slug);
      return response.data;
    },
  });

  const { data: papersData, isLoading: papersLoading } = useQuery({
    queryKey: ['papers', slug, year],
    queryFn: async () => {
      const response = await papersApi.getAll({ examSlug: slug, year, limit: 100 });
      return response.data;
    },
    enabled: !!slug && !isNaN(year),
  });

  if (examLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => router.push(`/${slug}`)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {examData?.exam?.shortName || 'Exam'}
          </button>
          
          <div className="flex items-center gap-3">
            <Calendar className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-gray-900">
              {examData?.exam?.name} - {year}
            </h1>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {papersLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-1/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : papersData?.length === 0 ? (
          <EmptyState
            title="No papers found"
            description={`No papers available for ${year}. The data might still be being processed.`}
            actionLabel="Browse All Exams"
            actionHref="/"
          />
        ) : (
          <div className="space-y-4">
            {papersData?.map((paper: Paper) => (
              <PaperCard key={paper._id} paper={paper} onView={setViewingPaper} />
            ))}
          </div>
        )}
      </main>

      <PDFViewer paper={viewingPaper} onClose={() => setViewingPaper(null)} />
    </div>
  );
}
