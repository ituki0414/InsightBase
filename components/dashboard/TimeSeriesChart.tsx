// components/dashboard/TimeSeriesChart.tsx - Time Series Chart Component

'use client';

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';

interface TimeSeriesDataPoint {
  date: string;
  month: string;
  year: number;
  review_count: number;
  average_rating: number;
}

interface TimeSeriesChartProps {
  data: TimeSeriesDataPoint[];
  chartType?: 'line' | 'bar' | 'combined';
  height?: number;
  showLegend?: boolean;
}

export function TimeSeriesChart({
  data,
  chartType = 'combined',
  height = 300,
  showLegend = true
}: TimeSeriesChartProps) {

  // データを整形（月の表示名を短くする）
  const formattedData = data.map(d => ({
    ...d,
    displayMonth: d.month.replace(/年|月/g, '/').replace(/\/$/, ''),
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-zinc-200 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-semibold text-zinc-900 mb-2">{payload[0].payload.month}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-zinc-600">{entry.name}:</span>
              <span className="font-semibold text-zinc-900">
                {entry.name === 'レビュー数' ? `${entry.value}件` : `${entry.value.toFixed(1)}⭐`}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (chartType === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={formattedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="displayMonth"
            tick={{ fill: '#71717a', fontSize: 12 }}
            stroke="#d4d4d8"
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: '#71717a', fontSize: 12 }}
            stroke="#d4d4d8"
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#71717a', fontSize: 12 }}
            stroke="#d4d4d8"
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend wrapperStyle={{ fontSize: '12px' }} />}
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="review_count"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ fill: '#3b82f6', r: 4 }}
            activeDot={{ r: 6 }}
            name="レビュー数"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="average_rating"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ fill: '#f59e0b', r: 4 }}
            activeDot={{ r: 6 }}
            name="平均評価"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'bar') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={formattedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="displayMonth"
            tick={{ fill: '#71717a', fontSize: 12 }}
            stroke="#d4d4d8"
          />
          <YAxis
            tick={{ fill: '#71717a', fontSize: 12 }}
            stroke="#d4d4d8"
          />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend wrapperStyle={{ fontSize: '12px' }} />}
          <Bar dataKey="review_count" fill="#3b82f6" name="レビュー数" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // Combined chart (default)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={formattedData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="displayMonth"
          tick={{ fill: '#71717a', fontSize: 12 }}
          stroke="#d4d4d8"
        />
        <YAxis
          yAxisId="left"
          tick={{ fill: '#71717a', fontSize: 12 }}
          stroke="#d4d4d8"
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          domain={[0, 5]}
          ticks={[0, 1, 2, 3, 4, 5]}
          tick={{ fill: '#71717a', fontSize: 12 }}
          stroke="#d4d4d8"
        />
        <Tooltip content={<CustomTooltip />} />
        {showLegend && <Legend wrapperStyle={{ fontSize: '12px' }} />}
        <Bar
          yAxisId="left"
          dataKey="review_count"
          fill="#3b82f6"
          name="レビュー数"
          radius={[8, 8, 0, 0]}
          opacity={0.8}
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="average_rating"
          stroke="#f59e0b"
          strokeWidth={3}
          dot={{ fill: '#f59e0b', r: 5 }}
          activeDot={{ r: 7 }}
          name="平均評価"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
