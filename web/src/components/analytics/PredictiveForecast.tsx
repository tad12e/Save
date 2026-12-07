import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarDays, ChartNoAxesColumnIncreasing, Info } from 'lucide-react';
import { ClipItem } from '../../types';

interface PredictiveForecastProps {
  clips?: ClipItem[];
  isDark?: boolean;
}

export const PredictiveForecast: React.FC<PredictiveForecastProps> = ({
  clips = [],
  isDark = true,
}) => {
  const recentActivity = useMemo(() => {
    const counts = new Map<string, number>();

    clips.forEach((clip) => {
      const createdAt = new Date(clip.createdAt);
      if (Number.isNaN(createdAt.getTime())) return;

      const key = `${createdAt.getFullYear()}-${createdAt.getMonth()}-${createdAt.getDate()}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (13 - index));
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

      return {
        date: date.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' }),
        actual: counts.get(key) || 0,
      };
    });
  }, [clips]);

  const activityCount = recentActivity.reduce((total, day) => total + day.actual, 0);
  const hasActivity = activityCount > 0;

  const cardClass = isDark
    ? 'bg-[#0E0E0E] border-[#262626] text-white'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedClass = isDark ? 'text-[#878787]' : 'text-slate-500';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`lg:col-span-7 rounded-2xl border p-4 sm:p-5 shadow-sm ${cardClass}`}
        aria-labelledby="recent-save-activity-title"
      >
        <div className="flex items-center gap-2.5 mb-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
            isDark
              ? 'bg-[#1C1B1B] text-[#3FE769] border-[#2A2A2A]'
              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
          }`}>
            <ChartNoAxesColumnIncreasing className="w-4 h-4" />
          </div>
          <div>
            <h3 id="recent-save-activity-title" className="text-sm sm:text-base font-bold">
              Recent save activity
            </h3>
            <p className={`text-[11px] mt-0.5 ${mutedClass}`}>
              Clips saved each day over the last 14 days
            </p>
          </div>
        </div>

        {hasActivity ? (
          <div className="w-full h-48 sm:h-52 mt-2" role="img" aria-label="Daily clips saved over the last 14 days">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={recentActivity} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="recentSaveActivityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isDark ? '#3FE769' : '#2D6A4F'} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={isDark ? '#3FE769' : '#2D6A4F'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#222222' : '#F1F5F9'}
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={{ stroke: isDark ? '#262626' : '#E2E8F0' }}
                  tick={{ fill: isDark ? '#878787' : '#64748B', fontSize: 10 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: isDark ? '#878787' : '#64748B', fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#181818' : '#0F172A',
                    borderColor: isDark ? '#262626' : '#334155',
                    borderRadius: '12px',
                    color: '#FFFFFF',
                    fontSize: '11px',
                  }}
                  formatter={(value: number) => [`${value} clips`, 'Saved']}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke={isDark ? '#3FE769' : '#2D6A4F'}
                  strokeWidth={2.5}
                  fill="url(#recentSaveActivityGradient)"
                  name="Saved"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className={`h-48 sm:h-52 flex flex-col items-center justify-center text-center ${mutedClass}`}>
            <CalendarDays className="w-6 h-6 mb-2 opacity-70" />
            <p className="text-sm font-medium">
              {clips.length === 0 ? 'Your activity will appear here after your first save.' : 'No clips were saved in the last 14 days.'}
            </p>
          </div>
        )}
        <p className={`pt-2.5 mt-2 border-t text-[11px] ${isDark ? 'border-[#222222]' : 'border-slate-100'} ${mutedClass}`}>
          {activityCount} {activityCount === 1 ? 'clip' : 'clips'} saved in this 14-day window
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className={`lg:col-span-5 rounded-2xl border p-4 sm:p-5 shadow-sm ${cardClass}`}
        aria-labelledby="forecast-availability-title"
      >
        <div className="flex items-center gap-2.5 mb-4">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
            isDark
              ? 'bg-[#1C1B1B] text-[#3FE769] border-[#2A2A2A]'
              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
          }`}>
            <Info className="w-4 h-4" />
          </div>
          <div>
            <h3 id="forecast-availability-title" className="text-sm sm:text-base font-bold">
              Forecasts &amp; insights
            </h3>
            <p className={`text-[11px] mt-0.5 ${mutedClass}`}>Availability</p>
          </div>
        </div>
        <div className={`rounded-xl border p-4 ${
          isDark ? 'bg-[#141414] border-[#262626]' : 'bg-slate-50 border-slate-200'
        }`}>
          <p className="text-sm font-semibold mb-1">Predictive forecasts aren’t available yet.</p>
          <p className={`text-xs leading-relaxed ${mutedClass}`}>
            This view shows recorded saves only. It won’t display projections, rankings, or confidence scores until those are backed by validated data.
          </p>
        </div>
      </motion.section>
    </div>
  );
};
