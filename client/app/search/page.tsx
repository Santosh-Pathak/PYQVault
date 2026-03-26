'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { papersApi, examsApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import PaperCard from '@/components/PaperCard';
import EmptyState from '@/components/EmptyState';
import PDFViewer from '@/components/PDFViewer';
import { useState } from 'react';
import { Paper } from '@/types';
import { Search, Filter } from 'lucide-react';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(initialQuery);
  const [selectedExam, setSelectedExam] = useState('');
  const [viewingPaper, setViewingPaper] = useState<Paper | null>(null);

  const { data: examsData } = useQuery({
    queryKey: ['exams'],
    queryFn: async () => {
      const response = await examsApi.getAll();
      return response.data;
    },
  });

  const { data: searchData, isLoading } = useQuery({
    queryKey: ['search', query, selectedExam],
    queryFn: async () => {
      const params: any = { limit: 50 };
      if (query) params.q = query;
      if (selectedExam) params.examSlug = selectedExam;
      const response = await papersApi.search(params);
      return response.data;
    },
    enabled: !!(query || selectedExam),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const url = new URL(window.location.href);
    if (query) {
      url.searchParams.set('q', query);
    } else {
      url.searchParams.delete('q');
    }
    window.history.pushState({}, '', url);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Search Papers</h1>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by exam, subject, or keywords..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full sm:w-48 pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary appearance-none bg-white"
              >
                <option value="">All Exams</option>
                {examsData?.map((exam: any) => (
                  <option key={exam.slug} value={exam.slug}>
                    {exam.shortName || exam.name}
                  </option>
                ))}
              </select>
            </div>
            
            <button
              type="submit"
              className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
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
        ) : !query && !selectedExam ? (
          <EmptyState
            title="Start your search"
            description="Enter a search term or select an exam to find question papers."
          />
        ) : searchData?.length === 0 ? (
          <EmptyState
            title="No results found"
            description="Try different keywords or browse all exams."
            actionLabel="Browse Exams"
            actionHref="/"
          />
        ) : (
          <>
            <p className="text-gray-600 mb-6">Found {searchData?.length || 0} papers</p>
            <div className="space-y-4">
              {searchData?.map((paper: Paper) => (
                <PaperCard key={paper._id} paper={paper} onView={setViewingPaper} />
              ))}
            </div>
          </>
        )}
      </main>

      <PDFViewer paper={viewingPaper} onClose={() => setViewingPaper(null)} />
    </div>
  );
}
