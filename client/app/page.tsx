'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { examsApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import ExamCard from '@/components/ExamCard';
import { PageLoader } from '@/components/LoadingSpinner';
import { BookOpen, Search, Filter } from 'lucide-react';
import Link from 'next/link';

const CATEGORIES = [
  { value: '', label: 'All Exams' },
  { value: 'central-govt', label: 'Central Government' },
  { value: 'banking', label: 'Banking' },
  { value: 'railway', label: 'Railway' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'management', label: 'Management' },
  { value: 'state', label: 'State Government' },
];

export default function HomePage() {
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['exams', category],
    queryFn: async () => {
      const response = await examsApi.getAll(category || undefined);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const filteredExams = data?.filter((exam: any) => 
    !searchQuery || 
    exam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.shortName?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const stats = {
    totalExams: data?.length || 0,
    totalPapers: data?.reduce((sum: number, exam: any) => sum + (exam.totalPapers || 0), 0) || 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Navbar />
      
      <div className="bg-gradient-to-br from-primary via-primary to-primary/90 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center justify-center gap-2 mb-6 px-4 py-2 bg-white/10 rounded-full backdrop-blur">
              <BookOpen className="h-5 w-5" />
              <span className="text-sm font-medium">Free PYQ Repository for India</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 tracking-tight">
              PYQVault
            </h1>
            <p className="text-xl text-primary-foreground/80 mb-10">
              Previous Year Question Papers for UPSC, SSC, IBPS, GATE, CAT & more
            </p>
            
            <div className="relative max-w-2xl mx-auto">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exams like UPSC, SSC CGL, GATE..."
                className="w-full pl-14 pr-6 py-4 text-lg rounded-2xl text-gray-900 placeholder-gray-400 shadow-2xl focus:ring-4 focus:ring-white/30"
              />
            </div>
            
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-primary-foreground/70">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                <span>{stats.totalExams} Exams</span>
              </div>
              <div className="w-px h-4 bg-white/20"></div>
              <span>{stats.totalPapers}+ Papers</span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Popular Exams</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { slug: 'upsc-cse', label: 'UPSC CSE' },
              { slug: 'ssc-cgl', label: 'SSC CGL' },
              { slug: 'ibps-po', label: 'IBPS PO' },
              { slug: 'rrb-ntpc', label: 'RRB NTPC' },
              { slug: 'gate-cs', label: 'GATE CS' },
              { slug: 'cat', label: 'CAT' }
            ].map((exam) => (
              <Link
                key={exam.slug}
                href={`/${exam.slug}`}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-white text-gray-600 border border-gray-200 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
              >
                {exam.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Browse by Category</h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                category === cat.value
                  ? 'bg-primary text-white shadow-md shadow-primary/25'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 hover:border-primary/30 hover:text-primary'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading && <PageLoader />}

        {isError && (
          <div className="text-center py-16">
            <p className="text-red-500">Failed to load exams. Please try again.</p>
          </div>
        )}

        {!isLoading && !isError && filteredExams.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Search className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No exams found</h3>
            <p className="text-gray-500">Try adjusting your search or category filter</p>
          </div>
        )}

        {!isLoading && !isError && filteredExams.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-500">
                Showing <span className="font-semibold text-gray-900">{filteredExams.length}</span> exams
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExams.map((exam: any) => (
                <ExamCard key={exam.slug} exam={exam} />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <span className="font-semibold text-gray-900">PYQVault</span>
            </div>
            <p className="text-sm text-gray-500">
              Free Previous Year Question Papers for Exam Preparation
            </p>
            <p className="text-xs text-gray-400 mt-4">
              Papers are property of respective examination authorities
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
