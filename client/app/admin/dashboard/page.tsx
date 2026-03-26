'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { FileText, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { formatDate, getStatusColor } from '@/lib/utils';

export default function AdminDashboard() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const response = await adminApi.getStats();
      return response.data;
    },
  });

  const handleRunScrape = async () => {
    try {
      await adminApi.runScrape();
      refetch();
    } catch (error) {
      console.error('Scrape failed:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Papers',
      value: data?.totalPapers || 0,
      icon: FileText,
      color: 'bg-blue-500',
    },
    {
      label: 'Pending Review',
      value: data?.pendingCount || 0,
      icon: Clock,
      color: 'bg-yellow-500',
    },
    {
      label: 'Approved',
      value: data?.approvedCount || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      label: 'Rejected',
      value: data?.rejectedCount || 0,
      icon: XCircle,
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of your PYQ collection</p>
        </div>
        <button
          onClick={handleRunScrape}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Run Scrapers
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Papers by Exam</h2>
        {data?.examBreakdown?.length > 0 ? (
          <div className="space-y-3">
            {data.examBreakdown.map((exam: any) => (
              <div key={exam.examSlug} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">{exam.examName}</span>
                <span className="text-gray-600">{exam.count} papers</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No exam data available</p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Link
            href="/admin/upload"
            className="flex items-center justify-center gap-2 p-4 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
          >
            Upload Paper
          </Link>
          <Link
            href="/admin/papers?status=pending"
            className="flex items-center justify-center gap-2 p-4 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors"
          >
            Review Pending ({data?.pendingCount || 0})
          </Link>
        </div>
      </div>
    </div>
  );
}
