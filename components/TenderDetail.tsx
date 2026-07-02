import React, { useState, useEffect } from 'react';
import { TenderNotice, RiskSeverity } from '../types';
import { RiskBadge } from './RiskBadge';
import { Timeline } from './Timeline';
import { summarizeTenderRisk } from '../services/gemini';
import { ArrowLeft, Download, ShieldCheck, FileSearch, BarChart3, ChevronRight, Sparkles, Loader2 } from 'lucide-react';

interface Props {
  tender: TenderNotice;
  onBack: () => void;
}

export const TenderDetail: React.FC<Props> = ({ tender, onBack }) => {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    async function fetchSummary() {
      setLoadingAi(true);
      const summary = await summarizeTenderRisk(tender);
      setAiSummary(summary);
      setLoadingAi(false);
    }
    fetchSummary();
  }, [tender]);

  const highRiskCount = tender.indicators.filter((i) => i.severity === RiskSeverity.HIGH).length;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-600 hover:text-blue-700 transition-colors mb-6 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Summary & Meta */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded uppercase tracking-wider">
                  {tender.referenceNumber}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 mt-2">{tender.title}</h1>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                    tender.status === 'Active' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {tender.status}
                </span>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed mb-6">{tender.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Estimated Value</p>
                <p className="text-lg font-bold text-slate-900">
                  {tender.estimatedValue ? `₹${(tender.estimatedValue / 10000000).toFixed(2)} Cr` : 'Not Disclosed'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Tender Category</p>
                <p className="text-lg font-medium text-slate-800">{tender.category}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Buyer Org</p>
                <p className="text-sm font-medium text-slate-800">{tender.org.name}</p>
                <p className="text-xs text-slate-500">{tender.org.location}</p>
              </div>
            </div>
          </section>

          {/* AI Analysis section */}
          <section className="bg-gradient-to-br from-indigo-900 to-blue-900 rounded-xl shadow-lg p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-blue-300" />
              <h2 className="text-lg font-bold">AI Risk Assessment</h2>
            </div>
            {loadingAi ? (
              <div className="flex items-center gap-3 animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-blue-100 text-sm italic">Analyzing procurement patterns...</span>
              </div>
            ) : (
              <div className="text-blue-50 text-sm leading-relaxed prose-invert">
                {aiSummary || 'No analysis available.'}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-white/10 flex gap-4 text-[10px] text-blue-300 font-mono uppercase tracking-widest">
              <span>Model: Gemini 3 Flash</span>
              <span>Confidence: HIGH</span>
            </div>
          </section>

          {/* Award Details if available */}
          {tender.aoc && (
            <section className="bg-emerald-50 rounded-xl border border-emerald-100 p-6">
              <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                Award of Contract (AOC)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-4 rounded-lg border border-emerald-200">
                  <p className="text-xs text-slate-500 font-semibold mb-1">Awarded To</p>
                  <p className="text-lg font-bold text-slate-900">{tender.aoc.supplierName}</p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-blue-600 font-medium">
                    <FileSearch className="w-3 h-3" />
                    Check GeM Records
                  </div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-emerald-200">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-semibold mb-1">Awarded Value</p>
                      <p className="text-lg font-bold text-slate-900">
                        ₹{(tender.aoc.awardedValue / 10000000).toFixed(2)} Cr
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 font-semibold mb-1">Total Bidders</p>
                      <p className="text-lg font-bold text-slate-900">{tender.aoc.numberOfBidders}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Documents */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Official Source Documents</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tender.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-red-50 flex items-center justify-center text-red-600 font-bold text-xs">
                      {doc.type}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{doc.title}</p>
                      <p className="text-[10px] text-slate-500 font-mono">SHA256: {doc.checksum}</p>
                    </div>
                  </div>
                  <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Indicators & Timeline */}
        <div className="space-y-8">
          {/* Risk Summary Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Risk Indicators</h3>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded ${
                  highRiskCount > 0 ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tender.indicators.length} Found
              </span>
            </div>
            <div className="p-4">
              {tender.indicators.map((ind) => (
                <RiskBadge key={ind.id} indicator={ind} showDetails={true} />
              ))}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="text-[10px] text-slate-400 leading-tight italic">
                  Indicators are based on India-tuned Phase 1 Red-Flag rules (Rule set v1.0). They are flags for triage,
                  not conclusions of fraud.
                </p>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Tender Timeline
            </h3>
            <Timeline tender={tender} />
          </div>

          {/* Comparable Tenders Mockup */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-slate-800 mb-4">Comparable Context</h3>
            <div className="space-y-4">
              <p className="text-xs text-slate-500">Other {tender.category} tenders by this buyer:</p>
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="group p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <p className="text-xs font-semibold text-slate-800 group-hover:text-blue-700">
                      T-2023-AIIMS-{i}0{i}2
                    </p>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500" />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">
                    Procurement of generic diagnostic reagents...
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
