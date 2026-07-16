import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queueAPI, tokenAPI } from '../api/endpoints';
import { 
  Users, Clock, AlertTriangle, ArrowLeft, ArrowUp, ArrowDown, Play, 
  XCircle, CheckCircle, Search, UserPlus, Sparkles, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const QueueDetails = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [isAddingToken, setIsAddingToken] = useState(false);

  // Fetch Queue info
  const { data: queueData, isLoading: queueLoading } = useQuery({
    queryKey: ['queue', id],
    queryFn: () => queueAPI.getQueue(id),
  });

  // Fetch Queue metrics
  const { data: metricsData, refetch: refetchMetrics } = useQuery({
    queryKey: ['queue-metrics', id],
    queryFn: () => queueAPI.getMetrics(id),
    refetchInterval: 5000, // Poll every 5s for real-time vibe
  });

  // Fetch active/waiting tokens
  const { data: tokensData, isLoading: tokensLoading } = useQuery({
    queryKey: ['tokens', id, { status: 'waiting', search: searchTerm }],
    queryFn: () => tokenAPI.getQueueTokens(id, { status: 'waiting', search: searchTerm }),
  });

  // Mutations
  const addTokenMutation = useMutation({
    mutationFn: tokenAPI.addToken,
    onSuccess: () => {
      queryClient.invalidateQueries(['tokens', id]);
      refetchMetrics();
      setNewCustomerName('');
      setIsAddingToken(false);
      toast.success('Token added successfully');
    },
    onError: (err) => toast.error(err.message),
  });

  const serveNextMutation = useMutation({
    mutationFn: () => tokenAPI.serveNextToken(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['tokens', id]);
      refetchMetrics();
      toast.success(`Now serving: Ticket #${res.data.token.tokenNumber} (${res.data.token.customerName})`);
    },
    onError: (err) => toast.error(err.message),
  });

  const moveUpMutation = useMutation({
    mutationFn: tokenAPI.moveTokenUp,
    onSuccess: () => {
      queryClient.invalidateQueries(['tokens', id]);
      toast.success('Moved token up');
    },
    onError: (err) => toast.error(err.message),
  });

  const moveDownMutation = useMutation({
    mutationFn: tokenAPI.moveTokenDown,
    onSuccess: () => {
      queryClient.invalidateQueries(['tokens', id]);
      toast.success('Moved token down');
    },
    onError: (err) => toast.error(err.message),
  });

  const cancelMutation = useMutation({
    mutationFn: tokenAPI.cancelToken,
    onSuccess: () => {
      queryClient.invalidateQueries(['tokens', id]);
      refetchMetrics();
      toast.success('Token cancelled successfully');
    },
    onError: (err) => toast.error(err.message),
  });

  const queue = queueData?.queue;
  const metrics = metricsData?.metrics;
  const tokens = tokensData?.tokens || [];

  const handleAddTokenSubmit = (e) => {
    e.preventDefault();
    if (!newCustomerName.trim()) return;
    addTokenMutation.mutate({ queueId: id, customerName: newCustomerName });
  };

  if (queueLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!queue) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Queue not found</h2>
        <Link to="/queues" className="mt-4 inline-flex items-center gap-2 text-brand-600 dark:text-brand-400">
          <ArrowLeft className="h-4 w-4" /> Back to Queues
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link to="/queues" className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <ArrowLeft className="h-5 w-5 text-slate-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{queue.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">Manage and distribute tokens.</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsAddingToken(!isAddingToken)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
          >
            <UserPlus className="h-4 w-4" />
            Add Customer
          </button>
          <button
            onClick={() => serveNextMutation.mutate()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors shadow-sm"
          >
            <Play className="h-4 w-4 fill-current" />
            Serve Next
          </button>
        </div>
      </div>

      {/* Metrics Banner */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Now Serving</span>
            <div className="p-1.5 bg-brand-50 dark:bg-brand-950/30 rounded-lg text-brand-600 dark:text-brand-400">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {metrics?.currentServing ? `#${metrics.currentServing.tokenNumber} - ${metrics.currentServing.customerName}` : 'None'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Waiting Line</span>
            <div className="p-1.5 bg-blue-50 dark:bg-blue-950/30 rounded-lg text-blue-600 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {metrics?.totalWaiting ?? 0}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg. Wait Time</span>
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {metrics?.averageWaitTime ?? 0} mins
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Longest Wait Time</span>
            <div className="p-1.5 bg-rose-50 dark:bg-rose-950/30 rounded-lg text-rose-600 dark:text-rose-450">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {metrics?.longestWait ?? 0} mins
            </span>
          </div>
        </div>
      </div>

      {/* Add Token Section */}
      {isAddingToken && (
        <form onSubmit={handleAddTokenSubmit} className="p-6 bg-slate-100/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex gap-4 items-end max-w-xl animate-in slide-in-from-top-4 duration-200">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Customer Name</label>
            <input
              type="text"
              required
              value={newCustomerName}
              onChange={(e) => setNewCustomerName(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white sm:text-sm"
              placeholder="e.g. Alex Johnson"
            />
          </div>
          <button
            type="submit"
            disabled={addTokenMutation.isPending}
            className="h-10 px-4 rounded-lg bg-brand-600 font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            Create Ticket
          </button>
        </form>
      )}

      {/* Search and Table Area */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 shadow-subtle">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ticket or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent focus:outline-none text-sm text-slate-900 dark:text-white"
          />
        </div>

        {tokensLoading ? (
          <div className="h-32 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-xl" />
        ) : tokens.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center bg-white dark:bg-slate-900">
            <Users className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500" />
            <h3 className="mt-4 text-lg font-medium text-slate-900 dark:text-white">Queue is empty</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Add a new customer to this queue.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-subtle">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-slate-900/50">
                    <th className="px-6 py-4">Ticket</th>
                    <th className="px-6 py-4">Customer Name</th>
                    <th className="px-6 py-4">Estimated Wait</th>
                    <th className="px-6 py-4">Joined At</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tokens.map((token, index) => (
                    <tr key={token.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center justify-center px-3 py-1 text-sm font-bold bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-300 rounded-lg">
                          #{token.tokenNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900 dark:text-white">
                        {token.customerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                        {token.estimatedWait} mins
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                        {new Date(token.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <div className="inline-flex items-center space-x-2">
                          <button
                            disabled={index === 0}
                            onClick={() => moveUpMutation.mutate(token.id)}
                            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 transition-colors"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            disabled={index === tokens.length - 1}
                            onClick={() => moveDownMutation.mutate(token.id)}
                            className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 transition-colors"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => cancelMutation.mutate(token.id)}
                            className="p-1.5 text-rose-400 hover:text-rose-600 transition-colors"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueDetails;
