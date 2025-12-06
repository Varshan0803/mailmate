import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { MetricCard } from "./MetricCard";
import { ChartCard } from "./ChartCard";

import { analyticsService, AnalyticsSummary, LogItem } from "../../../services/analytics";

interface DashboardProps {
  campaignId: string | null;
}

export function Dashboard({ campaignId }: DashboardProps) {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (campaignId) {
      fetchAnalytics(campaignId);
    }
  }, [campaignId]);

  const fetchAnalytics = async (id: string) => {
    setLoading(true);
    try {
      const [summary, logsData] = await Promise.all([
        analyticsService.getSummary(id),
        analyticsService.getLogs(id, 20) // Fetch last 20 logs for feed
      ]);
      setData(summary);
      setLogs(logsData?.items || []);
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
      setError("Failed to load analytics data.");
    } finally {
      setLoading(false);
    }
  };

  // Process logs for chart data (Engagement Over Time)
  const getChartData = () => {
    if (!logs.length) return [];

    // Group by hour
    const grouped: Record<string, { time: string; opens: number; clicks: number }> = {};

    (logs || []).forEach(log => {
      // Helper to safely parse timestamp
      const parseTs = (ts: any) => {
        if (typeof ts === 'object' && ts !== null && 'timestamp' in ts) {
          return new Date(ts.timestamp);
        }
        return new Date(ts);
      };

      // Process open events
      if (log.open_events && Array.isArray(log.open_events)) {
        log.open_events.forEach(ts => {
          const date = parseTs(ts);
          if (isNaN(date.getTime())) return; // Skip invalid dates

          const key = date.toISOString().slice(0, 13); // Group by hour: YYYY-MM-DDTHH
          const displayTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          if (!grouped[key]) {
            grouped[key] = { time: displayTime, opens: 0, clicks: 0 };
          }
          grouped[key].opens += 1;
        });
      }

      // Process click events
      if (log.click_events && Array.isArray(log.click_events)) {
        log.click_events.forEach(ts => {
          const date = parseTs(ts);
          if (isNaN(date.getTime())) return; // Skip invalid dates

          const key = date.toISOString().slice(0, 13);
          const displayTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          if (!grouped[key]) {
            grouped[key] = { time: displayTime, opens: 0, clicks: 0 };
          }
          grouped[key].clicks += 1;
        });
      }
    });

    // Sort by key (ISO string) to ensure chronological order
    return Object.keys(grouped).sort().map(key => grouped[key]);
  };

  const chartData = getChartData();

  if (!campaignId) {
    return (
      <main className="flex-1 overflow-auto p-8">
        <div className="text-center text-gray-500 mt-20">
          Please select a campaign from the dashboard to view analytics.
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex-1 overflow-auto p-8">
        <div className="text-center text-gray-500 mt-20">Loading analytics...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 overflow-auto p-8">
        <div className="text-center text-red-500 mt-20">{error}</div>
      </main>
    );
  }

  // Debug logging
  console.log("Analytics Data:", data);
  console.log("Logs Data:", logs);

  // Default values object to prevent crashes
  const safeData = data || {
    total: 0,
    open_rate: 0,
    click_rate: 0,
    unsubscribed_count: 0,
    bounces: 0,
    spam_reports: 0
  };

  return (
    <main className="flex-1 overflow-auto p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics</h1>
        <p className="text-gray-600">Overview of your email campaign performance</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <MetricCard label="Total Recipients" value={safeData.total?.toString() || "0"} decorationColor="bg-blue-500" />
        <MetricCard label="Open Rate" value={`${((safeData.open_rate || 0) * 100).toFixed(1)}%`} decorationColor="bg-green-500" />
        <MetricCard label="Click Rate" value={`${((safeData.click_rate || 0) * 100).toFixed(1)}%`} decorationColor="bg-green-500" />
        <MetricCard label="Unsubscribes" value={safeData.unsubscribed_count?.toString() || "0"} decorationColor="bg-red-500" />
        <MetricCard label="Bounces" value={safeData.bounces?.toString() || "0"} decorationColor="bg-red-500" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2">
          <ChartCard title="Engagement Over Time">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="opens" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="clicks" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 h-[350px] overflow-hidden flex flex-col">
          <h2 className="mb-4 font-semibold text-gray-900">Recent Activity</h2>
          <div className="overflow-y-auto flex-1 pr-2">
            {logs.length === 0 ? (
              <p className="text-gray-400 text-sm">No recent activity</p>
            ) : (
              <div className="space-y-4">
                {logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm border-b border-gray-50 pb-3 last:border-0">
                    <div className={`w-2 h-2 mt-1.5 rounded-full ${log.open_count > 0 ? 'bg-blue-500' : 'bg-gray-300'}`} />
                    <div>
                      <p className="font-medium text-gray-900">{log.email}</p>
                      <p className="text-gray-500 text-xs">
                        {log.open_count > 0 && `Opened ${log.open_count} times`}
                        {log.open_count > 0 && log.click_count > 0 && " • "}
                        {log.click_count > 0 && `Clicked ${log.click_count} times`}
                        {log.open_count === 0 && log.click_count === 0 && "Sent"}
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        {new Date(log.updated_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </main>
  );
}
