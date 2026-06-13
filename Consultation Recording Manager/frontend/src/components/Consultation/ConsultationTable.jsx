import React from 'react';
import { Edit2, Trash2, Upload, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

const ConsultationTable = ({
  consultations,
  page,
  pages,
  onPageChange,
  onSort,
  sortBy,
  onEdit,
  onDelete,
  onUpload,
}) => {
  const handleSort = (field) => {
    const isDesc = sortBy === `${field}:desc`;
    onSort(isDesc ? `${field}:asc` : `${field}:desc`);
  };

  return (
    <div className="space-y-4">
      {/* Table Container */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm bg-white dark:bg-slate-900 transition-colors">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 font-bold uppercase text-[10px] tracking-wider">
            <tr>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 select-none" onClick={() => handleSort('clientName')}>
                <span className="flex items-center gap-1.5">
                  Client Name
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </span>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 select-none" onClick={() => handleSort('consultationType')}>
                <span className="flex items-center gap-1.5">
                  Type
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </span>
              </th>
              <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 select-none" onClick={() => handleSort('consultationDate')}>
                <span className="flex items-center gap-1.5">
                  Date & Time
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </span>
              </th>
              <th className="px-6 py-4">Contact Info</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
            {consultations.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-12 text-slate-400 dark:text-slate-500 font-medium">
                  No consultations found. Try refining your search or add a new record.
                </td>
              </tr>
            ) : (
              consultations.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100">
                    {c.clientName}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 capitalize">
                      {c.consultationType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">
                      {new Date(c.consultationDate).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(c.consultationDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </td>
                  <td className="px-6 py-4 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <div>{c.clientEmail || 'No Email'}</div>
                    <div>{c.clientPhone || 'No Phone'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onUpload(c._id)}
                        className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 hover:bg-indigo-500 hover:text-white transition-all shadow-sm flex items-center gap-1 text-xs font-semibold"
                        title="Upload Recording"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Upload
                      </button>
                      <button
                        onClick={() => onEdit(c)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(c._id)}
                        className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border border-red-500/20 transition-all"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controller */}
      {pages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Page <span className="font-semibold">{page}</span> of <span className="font-semibold">{pages}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700 dark:text-slate-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === pages}
              className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700 dark:text-slate-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultationTable;
