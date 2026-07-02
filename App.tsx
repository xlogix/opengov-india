import React, { useState, useMemo } from 'react';
import { TenderNotice, TenderStatus, RiskSeverity } from './types';
import { MOCK_TENDERS } from './data/mockData';
import { TenderDetail } from './components/TenderDetail';
import { RiskBadge } from './components/RiskBadge';
import { IngestionCenter } from './components/IngestionCenter';
import {
  Search,
  LayoutDashboard,
  Map,
  FileText,
  Calendar,
  Building2,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Database,
} from 'lucide-react';

type TabId = 'dashboard' | 'map' | 'reports' | 'alerts' | 'ingestion';

const App: React.FC = () => {
  const [selectedTender, setSelectedTender] = useState<TenderNotice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [tenders, setTenders] = useState<TenderNotice[]>(MOCK_TENDERS);

  const filteredTenders = useMemo(() => {
    return tenders
      .filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.org.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }, [searchQuery, tenders]);

  const stats = useMemo(() => {
    const total = tenders.length;
    const highRisk = tenders.filter((t) => t.indicators.some((i) => i.severity === RiskSeverity.HIGH)).length;
    const totalValue = tenders.reduce((sum, t) => sum + (t.estimatedValue || 0), 0);
    return { total, highRisk, totalValue };
  }, [tenders]);

  const handleIngestedTender = (newTender: TenderNotice) => {
    setTenders((prev) => [newTender, ...prev]);
  };

  if (selectedTender) {
    return <TenderDetail tender={selectedTender} onBack={() => setSelectedTender(null)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar - Desktop Only */}
      <aside className="w-64 bg-slate-900 text-slate-300 hidden md:flex flex-col border-r border-slate-800">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
              OG
            </div>
            <h1 className="font-bold text-white text-lg leading-tight">
              OpenGov
              <br />
              <span className="text-blue-400 text-xs">INDIA MONITOR</span>
            </h1>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Tender Dashboard', icon: LayoutDashboard },
              { id: 'map', label: 'Geo Analysis', icon: Map },
              { id: 'reports', label: 'Evidence Packs', icon: FileText },
              { id: 'alerts', label: 'Risk Alerts', icon: AlertCircle },
              { id: 'ingestion', label: 'Ingestion Engine', icon: Database },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabId)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === item.id ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800">
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">System Status</p>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Pipeline Online
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search tenders, organizations, or IDs..."
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-0 rounded-lg text-sm transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end text-right">
              <p className="text-xs font-bold text-slate-900">Live Pilot V1</p>
              <p className="text-[10px] text-slate-500">Last Sync: Just now</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-xs uppercase">
              AD
            </div>
          </div>
        </header>

        {/* Dynamic Content Area */}
        {activeTab === 'ingestion' ? (
          <IngestionCenter onTenderIngested={handleIngestedTender} />
        ) : (
          <div className="p-6 space-y-6 flex-1">
            {/* Stats Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Monitored Tenders', value: stats.total, icon: FileText, color: 'text-blue-600' },
                { label: 'High Risk Flags', value: stats.highRisk, icon: AlertCircle, color: 'text-red-600' },
                {
                  label: 'Total Value Tracked',
                  value: `₹${(stats.totalValue / 10000000).toFixed(1)} Cr`,
                  icon: TrendingUp,
                  color: 'text-emerald-600',
                },
                { label: 'Pipeline Nodes', value: '3', icon: Database, color: 'text-slate-600' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase">{stat.label}</p>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Tender List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-800">Extraction Queue & Archived Notices</h2>
                <div className="flex gap-2">
                  <button className="text-xs font-bold text-blue-600 px-3 py-1 bg-blue-50 rounded hover:bg-blue-100">
                    Export All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {filteredTenders.map((tender) => (
                  <div
                    key={tender.id}
                    onClick={() => setSelectedTender(tender)}
                    className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                  >
                    <div className="flex flex-col lg:flex-row gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {tender.referenceNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              tender.status === TenderStatus.ACTIVE
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {tender.status}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {tender.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4">
                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <Building2 className="w-3.5 h-3.5" />
                            {tender.org.name}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-600">
                            <Calendar className="w-3.5 h-3.5" />
                            Deadline: {new Date(tender.submissionEndAt).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            ₹{tender.estimatedValue ? `${(tender.estimatedValue / 100000).toFixed(1)}L` : 'ND'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 min-w-[200px]">
                        {tender.indicators.slice(0, 2).map((ind) => (
                          <RiskBadge key={ind.id} indicator={ind} />
                        ))}
                        {tender.indicators.length > 2 && (
                          <p className="text-[10px] text-slate-400 font-medium pl-1">
                            + {tender.indicators.length - 2} more risk indicators
                          </p>
                        )}
                      </div>

                      <div className="flex items-center lg:items-center justify-end">
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </div>
                ))}

                {filteredTenders.length === 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center text-center">
                    <Search className="w-12 h-12 text-slate-200 mb-4" />
                    <h3 className="text-lg font-bold text-slate-800">No tenders found</h3>
                    <p className="text-slate-500 max-w-sm mt-1">
                      Try adjusting your search terms or running a manual seed ingestion.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 p-6 text-center text-slate-500 text-xs">
          <p>© 2024 OpenGov India Monitor | Build Phase 1: CPPP ePublishing Wedge</p>
          <div className="mt-2 flex justify-center gap-4">
            <a href="#" className="hover:text-blue-600">
              Methodology
            </a>
            <a href="#" className="hover:text-blue-600">
              Data Policy
            </a>
            <a href="#" className="hover:text-blue-600">
              API Documentation
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
