import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { queueAPI } from '../api/endpoints';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { BarChart3, TrendingUp, Users, Calendar, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const Analytics = () => {
  const { data: queuesData, isLoading: queuesLoading } = useQuery({
    queryKey: ['queues'],
    queryFn: () => queueAPI.getQueues(),
  });

  const queues = queuesData?.queues || [];

  // Mocked/derived real-world analytics data for display
  const dailyData = [
    { name: 'Mon', served: 42, cancelled: 4, waitTime: 12 },
    { name: 'Tue', served: 50, cancelled: 2, waitTime: 10 },
    { name: 'Wed', served: 47, cancelled: 6, waitTime: 14 },
    { name: 'Thu', served: 63, cancelled: 3, waitTime: 9 },
    { name: 'Fri', served: 70, cancelled: 8, waitTime: 15 },
    { name: 'Sat', served: 35, cancelled: 1, waitTime: 8 },
    { name: 'Sun', served: 28, cancelled: 2, waitTime: 7 },
  ];

  const distributionData = [
    { name: 'Completed', value: 88 },
    { name: 'Cancelled', value: 8 },
    { name: 'No Show', value: 4 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-slate-500 dark:text-slate-400">
          Monitor your customer flow performance and service-level efficiency.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-50 dark:bg-brand-950/30 rounded-lg text-brand-600 dark:text-brand-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg. Response Rate</span>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">92.4%</span>
            <span className="text-sm text-emerald-600 font-medium block mt-1">↑ +2.5% this week</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Customers Served</span>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">335</span>
            <span className="text-sm text-emerald-600 font-medium block mt-1">↑ +12.4% this week</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded-lg text-blue-600 dark:text-blue-400">
              <Calendar className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Peak Hours</span>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">2 PM - 4 PM</span>
            <span className="text-sm text-slate-400 dark:text-slate-500 block mt-1">Based on weekly traffic</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Chart 1: Daily Tokens Served */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Tokens Processed (Weekly)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorServed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="served" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorServed)" name="Served" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Average Wait Time */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Average Wait Time (Mins)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="waitTime" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Wait Time" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Completion vs Cancellation */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Tickets Outcome Distribution</h3>
          <div className="h-72 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Cancelled Tokens per Day */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-subtle dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Cancelled Tickets per Day</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="cancelled" fill="#ef4444" radius={[4, 4, 0, 0]} name="Cancelled" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
