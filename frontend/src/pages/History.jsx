import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queueAPI, tokenAPI } from '../api/endpoints';
import { ClipboardList, CheckCircle, XCircle, Search, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const History = () => {
  const [selectedQueueId, setSelectedQueueId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch all queues to let the user select which one to view history for
  const { data: queuesData, isLoading: queuesLoading } = useQuery({
    queryKey: ['queues'],
    queryFn: () => queueAPI.getQueues(),
  });

  const queues = queuesData?.queues || [];

  // Automatically select the first queue if none is selected
  useEffect(() => {
    if (queues.length > 0 && !selectedQueueId) {
      setSelectedQueueId(queues[0].id);
    }
  }, [queues, selectedQueueId]);

  // Fetch the history of tokens for the selected queue
  const { data: tokensData, isLoading: tokensLoading, error: tokensError } = useQuery({
    queryKey: ['history-tokens', selectedQueueId, statusFilter, searchTerm],
    queryFn: () => {
      if (!selectedQueueId) return { tokens: [] };
      // Passing filter option
      return tokenAPI.getQueueTokens(selectedQueueId, {
        status: statusFilter || undefined,
        search: searchTerm || undefined,
      });
    },
    enabled: !!selectedQueueId,
  });

  const tokens = tokensData?.tokens || [];
  // Filter out the 'waiting' or 'serving' tokens so we only show resolved history
  const historyTokens = tokens.filter(t => t.status === 'completed' || t.status === 'cancelled');

  if (tokensError) {
    toast.error('Failed to load history');
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">History Logs</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Review historical ticket records, completed visits, and cancellations.
        </p>
      </div>

      {/* Control bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 shadow-subtle">
        <div className="flex flex-1 flex-col sm:flex-row gap-4">
          {/* Select Queue */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Queue</label>
            <select
              value={selectedQueueId}
              onChange={(e) => setSelectedQueueId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white sm:text-sm"
            >
              {queuesLoading ? (
                <option>Loading queues...</option>
              ) : queues.length === 0 ? (
                <option>No queues available</option>
              ) : (
                queues.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Filter Status */}
          <div className="w-full sm:w-48">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white sm:text-sm"
            >
              <option value="">All Resolved</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Search Customer */}
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Search Customer</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search ticket number or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-slate-950 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white sm:text-sm"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      {tokensLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-full bg-slate-200 dark:bg-slate-800 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : historyTokens.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center bg-white dark:bg-slate-900">
          <ClipboardList className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500" />
          <h3 className="mt-4 text-lg font-medium text-slate-900 dark:text-white">No history records found</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Tickets that get served or cancelled will appear here.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-4">Ticket</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Joined At</th>
                  <th className="px-6 py-4">Resolved At</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {historyTokens.map((token) => (
                  <tr key={token.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center justify-center px-3 py-1 text-sm font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-lg">
                        #{token.tokenNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900 dark:text-white">
                      {token.customerName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                      {new Date(token.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                      {token.status === 'completed' 
                        ? new Date(token.servedAt).toLocaleString() 
                        : new Date(token.cancelledAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        token.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                      }`}>
                        {token.status === 'completed' ? (
                          <>
                            <CheckCircle className="h-3 w-3" />
                            Completed
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" />
                            Cancelled
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
