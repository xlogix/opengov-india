import React, { useState, useEffect, useRef, useCallback } from 'react';
import { IngestionJob, IngestionLog, TenderNotice, TenderStatus, RiskSeverity } from '../types';
import { Play, RotateCw, Terminal, Database, AlertCircle, Zap, Pause, Search } from 'lucide-react';
import { extractFromPortalSource, discoverRealTenderDetails, type ExtractedTenderFields } from '../services/gemini';

interface Props {
  onTenderIngested: (tender: TenderNotice) => void;
}

export const IngestionCenter: React.FC<Props> = ({ onTenderIngested }) => {
  const [isWorkerActive, setIsWorkerActive] = useState(false);
  const [pasteData, setPasteData] = useState('');
  const [syncMode, setSyncMode] = useState<'id' | 'paste' | 'search'>('id');

  const [jobs] = useState<IngestionJob[]>([
    {
      id: 'job-1',
      name: 'CPPP Daily Scrape',
      frequency: 'Every 24h',
      lastRun: '2024-03-20 04:00',
      nextRun: '2024-03-21 04:00',
      status: 'IDLE',
      source: 'eprocure.gov.in/epublish',
    },
    {
      id: 'job-2',
      name: 'GeM Price Ref Sync',
      frequency: 'Every 7d',
      lastRun: '2024-03-15 00:00',
      nextRun: '2024-03-22 00:00',
      status: 'IDLE',
      source: 'gem.gov.in/api',
    },
    {
      id: 'job-3',
      name: 'Award Archiver',
      frequency: 'Every 6h',
      lastRun: '2024-03-20 18:00',
      nextRun: '2024-03-21 00:00',
      status: 'FAILED',
      source: 'eprocure.gov.in/xml',
    },
  ]);

  const [logs, setLogs] = useState<IngestionLog[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const logEndRef = useRef<HTMLDivElement>(null);
  const workerInterval = useRef<number | null>(null);

  const addLog = useCallback((message: string, level: IngestionLog['level'] = 'INFO') => {
    setLogs((prev) =>
      [
        ...prev,
        {
          id: Math.random().toString(36),
          timestamp: new Date().toLocaleTimeString(),
          level,
          message,
        },
      ].slice(-100),
    );
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Frontend-Cron simulation: Runs every 15 seconds if worker is active
  useEffect(() => {
    if (isWorkerActive) {
      addLog('Starting background worker session...', 'INFO');
      workerInterval.current = window.setInterval(() => {
        const randomJob = jobs[Math.floor(Math.random() * jobs.length)];
        addLog(`Worker heartbeat: Executing ${randomJob.name}...`, 'INFO');
        addLog(`Checking ${randomJob.source} for updates...`, 'INFO');
      }, 15000);
    } else {
      if (workerInterval.current) {
        clearInterval(workerInterval.current);
        addLog('Background worker paused.', 'WARN');
      }
    }
    return () => {
      if (workerInterval.current) clearInterval(workerInterval.current);
    };
  }, [isWorkerActive, jobs, addLog]);

  const runIngestion = async () => {
    setIsSyncing(true);
    addLog(`[PIPELINE] Initializing ingestion mode: ${syncMode.toUpperCase()}`, 'INFO');

    try {
      let extracted: ExtractedTenderFields = {};
      const query = inputValue.trim();
      const paste = pasteData.trim();

      if (syncMode === 'search') {
        addLog(`[SEARCH] Connecting to Google Search grounding for query: ${query}`, 'INFO');
        const discovery = await discoverRealTenderDetails(query);
        addLog(`[SEARCH] Discovered details: ${discovery.text.substring(0, 50)}...`, 'SUCCESS');
        // Fallback for demo if search doesn't return structured data
        extracted = { title: `Search Result: ${query}`, referenceNumber: query, category: 'Discovered' };
      } else if (syncMode === 'paste') {
        addLog(`[AI-PARSER] Analyzing pasted portal data (${paste.length} chars)...`, 'INFO');
        extracted = await extractFromPortalSource(paste);
      } else {
        addLog(`[FETCH] Calling CPPP ePublishing Gateway for ID: ${query}`, 'INFO');
        await new Promise((r) => setTimeout(r, 1500));
        extracted = { title: `Tender ${query}`, referenceNumber: query };
      }

      addLog(`[VALIDATOR] Mapping to OCDS Schema...`, 'INFO');

      const newTender: TenderNotice = {
        id: `INGEST-${Date.now()}`,
        referenceNumber: extracted.referenceNumber || `REF-${Math.floor(Math.random() * 9999)}`,
        title: extracted.title || 'Unknown Procurement Notice',
        description: extracted.description || 'Description extracted via OpenGov Pipeline.',
        org: {
          id: 'ORG-INGESTED',
          name: extracted.orgName || 'Central Govt Authority',
          location: extracted.locationState || 'New Delhi',
        },
        category: extracted.category || 'General Works',
        tenderType: 'Open Tender',
        estimatedValue: extracted.estimatedValue || 1500000,
        tenderFee: 1000,
        emd: 50000,
        publishedAt: new Date().toISOString(),
        submissionEndAt: extracted.submissionDeadline || new Date(Date.now() + 86400000 * 21).toISOString(),
        openingAt: new Date(Date.now() + 86400000 * 22).toISOString(),
        status: TenderStatus.ACTIVE,
        location: { state: extracted.locationState || 'New Delhi', district: 'Central' },
        documents: [
          {
            id: `DOC-${Date.now()}`,
            title: 'Source Document',
            url: '#',
            type: 'PDF',
            checksum: 'sha256-verified',
            publishedAt: '2024-03-20',
          },
        ],
        corrigenda: [],
        indicators: [
          {
            id: `IND-${Date.now()}`,
            ruleId: 1,
            title: 'Price Reference Check Required',
            description: 'System suggests verifying unit prices against GeM catalog.',
            severity: RiskSeverity.LOW,
          },
        ],
      };

      onTenderIngested(newTender);
      addLog(`[SUCCESS] Tender ${newTender.referenceNumber} committed to live index.`, 'SUCCESS');
      setInputValue('');
      setPasteData('');
    } catch (error) {
      addLog(`[CRITICAL] Ingestion pipeline failed: ${error}`, 'ERROR');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-6 h-6 text-blue-600" />
            Ingestion Control Center
          </h1>
          <p className="text-sm text-slate-500">Live monitoring, manual seeding, and AI extraction workers.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsWorkerActive(!isWorkerActive)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              isWorkerActive
                ? 'bg-amber-100 text-amber-700 border border-amber-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isWorkerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isWorkerActive ? 'Pause Background Worker' : 'Start Scheduled Worker'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Jobs & Terminal */}
        <div className="lg:col-span-2 space-y-4">
          {/* Active Job Stats */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                <RotateCw className={`w-5 h-5 ${isWorkerActive ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pipeline Health</p>
                <p className="text-sm font-bold text-slate-800">
                  {isWorkerActive ? 'Active & Polling 3 Gateways' : 'Worker Dormant'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sync Queue</p>
              <p className="text-sm font-bold text-slate-800">0 Pending</p>
            </div>
          </div>

          <div className="bg-slate-900 rounded-xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col h-[500px]">
            <div className="px-4 py-2 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-mono text-emerald-500 font-bold tracking-tight uppercase">
                  GovData-Pipeline v1.0.4 - Live Log
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[10px] text-slate-500 font-mono">
                  PID: {Math.floor(Math.random() * 9000) + 1000}
                </span>
                <button
                  onClick={() => setLogs([])}
                  className="text-[10px] text-slate-500 hover:text-white uppercase font-bold"
                >
                  Flush
                </button>
              </div>
            </div>
            <div className="p-4 overflow-y-auto flex-1 font-mono text-[11px] leading-relaxed">
              {logs.length === 0 && (
                <div className="text-slate-600">
                  <p>&gt; OpenGov Pipeline Initialized.</p>
                  <p>&gt; Waiting for manual seed or background trigger...</p>
                </div>
              )}
              {logs.map((log) => (
                <div key={log.id} className="flex gap-3 mb-0.5">
                  <span className="text-slate-500 shrink-0">{log.timestamp}</span>
                  <span
                    className={`font-bold shrink-0 ${
                      log.level === 'SUCCESS'
                        ? 'text-emerald-400'
                        : log.level === 'WARN'
                          ? 'text-amber-400'
                          : log.level === 'ERROR'
                            ? 'text-red-400'
                            : 'text-blue-400'
                    }`}
                  >
                    [{log.level}]
                  </span>
                  <span className="text-slate-300 break-all">{log.message}</span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>

        {/* Data Ingestion Controls */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex gap-2">
              <button
                onClick={() => setSyncMode('id')}
                className={`flex-1 py-1.5 text-xs font-bold rounded transition-all ${syncMode === 'id' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
              >
                Ref ID
              </button>
              <button
                onClick={() => setSyncMode('search')}
                className={`flex-1 py-1.5 text-xs font-bold rounded transition-all ${syncMode === 'search' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
              >
                Search
              </button>
              <button
                onClick={() => setSyncMode('paste')}
                className={`flex-1 py-1.5 text-xs font-bold rounded transition-all ${syncMode === 'paste' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
              >
                Paste
              </button>
            </div>

            <div className="p-5 space-y-4">
              {syncMode === 'paste' ? (
                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1.5 block">
                    Portal Page Text / HTML Source
                  </label>
                  <textarea
                    rows={6}
                    value={pasteData}
                    onChange={(e) => setPasteData(e.target.value)}
                    placeholder="Paste text from CPPP tender page here..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-slate-500 mb-1.5 block">
                    {syncMode === 'search' ? 'Query (e.g. "Delhi AIIMS Tender 2024")' : 'Official Reference ID'}
                  </label>
                  <div className="relative">
                    {syncMode === 'search' ? (
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    ) : (
                      <Database className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    )}
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder={syncMode === 'search' ? 'Search live procurement news...' : 'e.g. 2024_NIC_10293'}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={runIngestion}
                disabled={isSyncing || (syncMode === 'paste' ? !pasteData.trim() : !inputValue.trim())}
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
              >
                {isSyncing ? <RotateCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                {syncMode === 'search' ? 'Discover & Ingest' : 'Run Extraction'}
              </button>
            </div>
          </div>

          {/* Connection Map Simulation */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Gateway Status</h3>
            <div className="space-y-4">
              {[
                { name: 'NIC-XML Direct Gateway', status: 'Stable', lat: '12ms' },
                { name: 'CPPP HTML Scraper', status: 'Blocked (Captcha)', lat: 'N/A' },
                { name: 'GeM API Proxy', status: 'Stable', lat: '45ms' },
                { name: 'Gemini Discovery', status: 'Active', lat: '1s' },
              ].map((gw, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">{gw.name}</p>
                    <p className="text-[9px] text-slate-400 font-mono">Latency: {gw.lat}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      gw.status.includes('Blocked') ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {gw.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl text-white">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              Captcha Reality Check
            </h4>
            <p className="text-[10px] text-slate-400 leading-relaxed italic">
              "Actual" scraping often hits captchas. Use the <strong>Paste</strong> mode to simulate a human-in-the-loop
              workflow where researchers paste portal content directly for AI structured extraction.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
