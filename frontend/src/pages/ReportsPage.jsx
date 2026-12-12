import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import StatCard from '../components/StatCard';
import Segmented from '../components/Segmented';
import PartyLedgerReport from '../components/PartyLedgerReport';
import ProfitLossReport from '../components/ProfitLossReport';
import { Download, Scale } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import dayjs from 'dayjs';
import usePageState from '../hooks/usePageState';
import { APP_ICONS } from '../lib/appIcons';

const fmt = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;
const fmtN = (n) => (n || 0).toLocaleString('en-IN');

// Shared chart styling
const AXIS_TICK = { fontSize: 11, fill: 'var(--chart-tick)' };
const TOOLTIP_STYLE = { borderRadius: 12, background: 'var(--chart-tooltip)', border: '1px solid var(--chart-grid)', boxShadow: '0 10px 25px -12px rgba(15,23,42,0.25)', fontSize: 12 };
const CHART_BLUE = 'var(--chart-blue)';

const DATE_FMT = 'YYYY-MM-DD';
// Financial year runs April to March
const fyStart = () => dayjs().month(3).startOf('month').subtract(dayjs().month() < 3 ? 1 : 0, 'year');
const PRESETS = [
  { label: 'Today', get: () => [dayjs(), dayjs()] },
  { label: 'This Week', get: () => [dayjs().startOf('week'), dayjs()] },
  { label: 'This Month', get: () => [dayjs().startOf('month'), dayjs()] },
  { label: 'Last Month', get: () => [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
  { label: 'This FY', get: () => [fyStart(), dayjs()] },
];

const REPORTS = [
  { key: 'overview', label: 'Overview', icon: APP_ICONS.growth },
  { key: 'party-ledger', label: 'Party Ledger', icon: APP_ICONS.parties },
  { key: 'profit-loss', label: 'Profit & Loss', icon: Scale },
];

export default function ReportsPage() {
  const [params, setParams] = useSearchParams();
  const report = REPORTS.some(r => r.key === params.get('report')) ? params.get('report') : 'overview';
  const [activeTab, setActiveTab] = usePageState('activeTab', 'production');
  const [data, setData] = useState(null);
  const [from, setFrom] = usePageState('from', dayjs().startOf('month').format('YYYY-MM-DD'));
  const [to, setTo] = usePageState('to', dayjs().format('YYYY-MM-DD'));

  useEffect(() => {
    if (report !== 'overview') return;
    api.get(`/dashboard/summary?from=${from}&to=${to}`)
      .then(res => setData(res.data))
      .catch(console.error);
  }, [from, to, report]);

  const tabs = [
    { key: 'production', label: 'Production', icon: APP_ICONS.production },
    { key: 'sales', label: 'Sales', icon: APP_ICONS.sales },
    { key: 'expenses', label: 'Expenses', icon: APP_ICONS.expenses },
    { key: 'outstanding', label: 'Outstanding', icon: APP_ICONS.dues },
  ];

  return (
    <div className="space-y-4 fade-in md:space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">Business insights and performance metrics</p>
        </div>
        <button className="btn-secondary self-start">
          <Download size={16} /> Export PDF
        </button>
      </div>

      <Segmented options={REPORTS} value={report} onChange={key => setParams(key === 'overview' ? {} : { report: key }, { replace: true })} />

      {/* Date Range */}
      <div className="card flex flex-wrap items-end gap-3 md:gap-4">
        <div>
          <label className="label">From Date</label>
          <input type="date" className="input w-44" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="label">To Date</label>
          <input type="date" className="input w-44" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2 pb-0.5">
          {PRESETS.map(({ label, get }) => (
            <button key={label} className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300" onClick={() => {
              const [start, end] = get();
              setFrom(start.format(DATE_FMT)); setTo(end.format(DATE_FMT));
            }}>{label}</button>
          ))}
        </div>
      </div>

      {report === 'party-ledger' && <PartyLedgerReport from={from} to={to} />}
      {report === 'profit-loss' && <ProfitLossReport from={from} to={to} />}

      {report === 'overview' && <>
      {/* Summary Cards */}
      {data && (
        <section className="grid grid-cols-2 gap-2.5 md:gap-4 lg:grid-cols-4">
          <StatCard icon={APP_ICONS.production} label="Total Production" value={fmtN(data.production) + ' pcs'} tone="blue" />
          <StatCard icon={APP_ICONS.sales} label="Total Sales" value={fmt(data.sales)} tone="emerald" />
          <StatCard icon={APP_ICONS.collections} label="Total Collection" value={fmt(data.collection)} tone="teal" />
          <StatCard icon={APP_ICONS.expenses} label="Total Expenses" value={fmt(data.expenses)} tone="rose" />
        </section>
      )}

      {/* Tabs */}
      <Segmented options={tabs} value={activeTab} onChange={setActiveTab} />

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
        {activeTab === 'production' && (
          <>
            <section className="panel">
              <div className="panel-header">
                <h3 className="text-sm font-bold text-slate-900">Daily Production Trend</h3>
                <p className="text-xs text-slate-500">Bricks produced in the selected period</p>
              </div>
              <div className="p-3 md:p-4">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data?.productionTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="_id" tick={AXIS_TICK} tickFormatter={d => dayjs(d).format('DD')} axisLine={false} tickLine={false} />
                    <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} />
                    <Tooltip cursor={{ fill: 'var(--chart-cursor)' }} contentStyle={TOOLTIP_STYLE} formatter={v => [fmtN(v) + ' pcs', 'Production']} labelFormatter={d => dayjs(d).format('DD MMM')} />
                    <Bar dataKey="total" fill={CHART_BLUE} radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="panel">
              <div className="panel-header">
                <h3 className="text-sm font-bold text-slate-900">Production Summary</h3>
                <p className="text-xs text-slate-500">Totals for the selected period</p>
              </div>
              <div className="divide-y divide-slate-100 px-4 md:px-5">
                <div className="flex justify-between py-3.5 text-sm">
                  <span className="text-slate-600">Total Produced</span>
                  <span className="font-bold text-slate-900">{fmtN(data?.production)} pcs</span>
                </div>
                <div className="flex justify-between py-3.5 text-sm">
                  <span className="text-slate-600">Average per Day</span>
                  <span className="font-bold text-slate-900">{fmtN(Math.round((data?.production || 0) / (dayjs(data?.to).diff(dayjs(data?.from), "day") + 1)))} pcs</span>
                </div>
                <div className="flex justify-between py-3.5 text-sm">
                  <span className="text-slate-600">Low Stock Items</span>
                  <span className="font-bold text-rose-600">{data?.lowStockCount || 0} items</span>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'sales' && (
          <>
            <section className="panel">
              <div className="panel-header">
                <h3 className="text-sm font-bold text-slate-900">Sales Trend</h3>
                <p className="text-xs text-slate-500">Invoiced amount in the selected period</p>
              </div>
              <div className="p-3 md:p-4">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={data?.salesTrend || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="_id" tick={AXIS_TICK} tickFormatter={d => dayjs(d).format('DD')} axisLine={false} tickLine={false} />
                    <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} tickFormatter={v => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v)} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [fmt(v), 'Sales']} />
                    <Line type="monotone" dataKey="sales" stroke={CHART_BLUE} strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="panel">
              <div className="panel-header">
                <h3 className="text-sm font-bold text-slate-900">Sales vs Collections</h3>
                <p className="text-xs text-slate-500">How much of the invoiced amount is collected</p>
              </div>
              <div className="space-y-4 p-4 md:p-5">
                <div>
                  <div className="mb-1.5 flex justify-between text-sm"><span className="text-slate-600">Total Sales</span><span className="font-bold text-slate-900">{fmt(data?.sales)}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-primary-600" style={{ width: '100%' }}></div></div>
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-sm"><span className="text-slate-600">Collections</span><span className="font-bold text-emerald-700">{fmt(data?.collection)}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${data?.sales ? Math.min(100, (data.collection / data.sales) * 100) : 0}%` }}></div>
                  </div>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="text-slate-600">Outstanding</span>
                  <span className="font-bold text-rose-600">{fmt(data?.outstanding)}</span>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'expenses' && (
          <div className="lg:col-span-2">
            <StatCard icon={APP_ICONS.expenses} label="Expense Summary" hint="Total expenses in selected period" value={fmt(data?.expenses)} tone="rose" />
          </div>
        )}

        {activeTab === 'outstanding' && (
          <div className="lg:col-span-2">
            <StatCard icon={APP_ICONS.dues} label="Customer Outstanding" hint="Total amount due from customers" value={fmt(data?.outstanding)} tone="rose" />
          </div>
        )}
      </div>
      </>}
    </div>
  );
}
