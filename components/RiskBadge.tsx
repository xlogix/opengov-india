import React from 'react';
import { RiskSeverity, RiskIndicator } from '../types';
import { AlertTriangle } from 'lucide-react';

interface Props {
  indicator: RiskIndicator;
  showDetails?: boolean;
}

export const RiskBadge: React.FC<Props> = ({ indicator, showDetails = false }) => {
  const getColors = (severity: RiskSeverity) => {
    switch (severity) {
      case RiskSeverity.HIGH:
        return 'bg-red-50 text-red-700 border-red-200';
      case RiskSeverity.MEDIUM:
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case RiskSeverity.LOW:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className={`border rounded-lg p-3 ${getColors(indicator.severity)} mb-2`}>
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold text-sm leading-tight">{indicator.title}</h4>
          <p className="text-xs mt-1 opacity-90">{indicator.description}</p>
          {showDetails && indicator.supportingText && (
            <div className="mt-2 text-xs font-mono bg-white/50 p-1.5 rounded border border-black/5 italic">
              Evidence: {indicator.supportingText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
