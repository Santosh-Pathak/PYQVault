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
import { ArrowLeft, Building2, FileText } from 'lucide-react';
import Link from 'next/link';

export default function ExamPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.exam as string;
  
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [viewingPaper, setViewingPaper] = useState<Paper | null>(null);

  const { data: examData, isLoading: examLoading } = useQuery({
    queryKey: ['exam', slug],
    queryFn: async () => {
      const response = await examsApi.getBySlug(slug);
      return response.data;
    },
  });

  const { data: papersData, isLoading: papersLoading } = useQuery({
    queryKey: ['papers', slug, selectedYear],
    queryFn: async () => {
      const params: any = { examSlug: slug, limit: 100 };
      if (selectedYear) params.year = selectedYear;
      const response = await papersApi.getAll(params);
      return response.data;
    },
    enabled: !!slug,
  });

  if (examLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!examData?.exam) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <EmptyState
            title="Exam not found"
            description="The exam you're looking for doesn't exist."
            actionLabel="Browse Exams"
            actionHref="/"
          />
        </div>
      </div>
    );
  }

  const { exam, years, totalPapers } = examData;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          
          <div className="flex items-start gap-4">
            <div className="p-4 bg-primary/10 rounded-xl">
              <Building2 className="h-10 w-10 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{exam.name}</h1>
              <p className="text-gray-600 mt-1">{exam.authority}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className="flex items-center gap-1 text-sm text-gray-500">
                  <FileText className="h-4 w-4" />
                  {totalPapers} papers
                </span>
              </div>
            </div>
          </div>

          {exam.description && (
            <p className="mt-6 text-gray-600 max-w-3xl">{exam.description}</p>
          )}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelectedYear(null)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedYear === null
                ? 'bg-primary text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            All Years
          </button>
          {years?.map((year: number) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedYear === year
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {year}
            </button>
          ))}
        </div>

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
            description={selectedYear 
              ? `No papers available for ${selectedYear}. Try selecting a different year.`
              : "No papers available for this exam yet."
            }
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
