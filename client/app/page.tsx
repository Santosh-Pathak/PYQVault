'use client';

import { useQuery } from '@tanstack/react-query';
import { examsApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import ExamCard from '@/components/ExamCard';
import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';

const CATEGORIES = [
  { value: '', label: 'All' },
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

  const { data, isLoading } = useQuery({
    queryKey: ['exams', category],
    queryFn: async () => {
      const response = await examsApi.getAll(category || undefined);
      return response.data;
    },
  });

  const filteredExams = data?.filter((exam: any) => 
    !searchQuery || 
    exam.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exam.shortName?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="bg-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="h-12 w-12" />
            <h1 className="text-4xl md:text-5xl font-bold">PYQVault</h1>
          </div>
          <p className="text-xl text-primary-foreground/80 mb-8">
            Previous Year Question Papers for Government Exams
          </p>
          <div className="max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exams..."
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl text-gray-900 focus:ring-4 focus:ring-white/30"
              />
            </div>
          </div>
          <div className="mt-6 text-primary-foreground/60">
            {data?.length || 0} exams available
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                category === cat.value
                  ? 'bg-primary text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="h-12 bg-gray-200 rounded mb-4"></div>
                <div className="flex justify-between">
                  <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                  <div className="h-6 w-16 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">No exams found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam: any) => (
              <ExamCard key={exam.slug} exam={exam} />
            ))}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
          <p>PYQVault - Free Previous Year Question Papers</p>
          <p className="text-sm mt-2">Built for exam aspirants, by exam aspirants</p>
        </div>
      </footer>
    </div>
  );
}
