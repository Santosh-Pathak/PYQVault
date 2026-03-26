'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { adminApi } from '@/lib/api';
import { CheckCircle, XCircle, Trash2, Edit2, FileText } from 'lucide-react';
import { formatDate, getStatusColor, formatBytes } from '@/lib/utils';
import { useState } from 'react';

export default function AdminPapers() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const statusFilter = searchParams.get('status') || 'all';
  
  const [editingPaper, setEditingPaper] = useState<any>(null);
  const [editForm, setEditForm] = useState({ year: '', shift: '', subject: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['adminPapers', statusFilter],
    queryFn: async () => {
      if (statusFilter === 'pending') {
        const response = await adminApi.getPending();
        return { data: response.data, pagination: response.pagination };
      }
      const response = await adminApi.getPending(1, 100);
      return { data: response.data, pagination: response.pagination };
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await adminApi.update(id, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPapers'] });
      setEditingPaper(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await adminApi.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPapers'] });
    },
  });

  const handleStatusChange = (id: string, status: string) => {
    updateMutation.mutate({ id, data: { status } });
  };

  const handleEdit = (paper: any) => {
    setEditingPaper(paper._id);
    setEditForm({
      year: paper.year.toString(),
      shift: paper.shift || '',
      subject: paper.subject || '',
    });
  };

  const handleSaveEdit = (id: string) => {
    updateMutation.mutate({
      id,
      data: {
        year: parseInt(editForm.year),
        shift: editForm.shift || undefined,
        subject: editForm.subject || undefined,
      },
    });
  };

  const allPapers = data?.data || [];
  const filteredPapers = statusFilter === 'all' 
    ? allPapers 
    : allPapers.filter((p: any) => p.status === statusFilter);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Papers</h1>
        <p className="text-gray-600 mt-1">Manage uploaded question papers</p>
      </div>

      <div className="flex gap-2">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <a
            key={status}
            href={`/admin/papers${status !== 'all' ? `?status=${status}` : ''}`}
            className={`px-4 py-2 rounded-lg capitalize ${
              statusFilter === status
                ? 'bg-primary text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {status}
          </a>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">File</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredPapers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  No papers found
                </td>
              </tr>
            ) : (
              filteredPapers.map((paper: any) => (
                <tr key={paper._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{paper.fileName || 'Untitled'}</p>
                        {paper.fileSize && (
                          <p className="text-sm text-gray-500">{formatBytes(paper.fileSize)}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{paper.examName}</td>
                  <td className="px-6 py-4">
                    {editingPaper === paper._id ? (
                      <input
                        type="number"
                        value={editForm.year}
                        onChange={(e) => setEditForm({ ...editForm, year: e.target.value })}
                        className="w-20 px-2 py-1 border rounded"
                      />
                    ) : (
                      paper.year
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(paper.status)}`}>
                      {paper.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{formatDate(paper.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {paper.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(paper._id, 'approved')}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="Approve"
                          >
                            <CheckCircle className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleStatusChange(paper._id, 'rejected')}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Reject"
                          >
                            <XCircle className="h-5 w-5" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleEdit(paper)}
                        className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                        title="Edit"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                      {editingPaper === paper._id && (
                        <button
                          onClick={() => handleSaveEdit(paper._id)}
                          className="px-2 py-1 text-sm bg-primary text-white rounded"
                        >
                          Save
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (confirm('Delete this paper?')) {
                            deleteMutation.mutate(paper._id);
                          }
                        }}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
