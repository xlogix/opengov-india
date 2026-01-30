
import React from 'react';
import { 
  AlertTriangle, 
  FileText, 
  Clock, 
  Users, 
  TrendingUp, 
  ShieldAlert,
  Search,
  MapPin,
  Building2,
  Calendar
} from 'lucide-react';

export const RISK_RULES = [
  { id: 1, title: "Unit price exceeds reference price", category: "Pricing" },
  { id: 2, title: "Awarded value far above ECV", category: "Pricing" },
  { id: 3, title: "Price volatility for same category", category: "Pricing" },
  { id: 4, title: "Single bidder or low competition", category: "Competition" },
  { id: 5, title: "Vendor concentration", category: "Competition" },
  { id: 6, title: "Multiple corrigenda", category: "Process" },
  { id: 7, title: "Last-minute deadline extension", category: "Process" },
  { id: 8, title: "Late technical spec changes", category: "Process" },
  { id: 9, title: "Late eligibility changes", category: "Process" },
  { id: 10, title: "Unusually short bidding window", category: "Design" },
  { id: 11, title: "High EMD or tender fee relative to ECV", category: "Design" },
  { id: 12, title: "Restrictive 'make/model only' language", category: "Design" },
  { id: 13, title: "Disproportionate experience/turnover", category: "Design" },
  { id: 14, title: "Repeat tendering for similar scope", category: "Patterns" },
  { id: 15, title: "Split procurement pattern", category: "Patterns" },
];

export const CATEGORY_ICONS = {
  Pricing: <TrendingUp className="w-4 h-4" />,
  Competition: <Users className="w-4 h-4" />,
  Process: <Clock className="w-4 h-4" />,
  Design: <FileText className="w-4 h-4" />,
  Patterns: <ShieldAlert className="w-4 h-4" />,
};

export const COLORS = {
  primary: '#1e40af', // blue-800
  secondary: '#334155', // slate-700
  highRisk: '#dc2626', // red-600
  mediumRisk: '#ea580c', // orange-600
  lowRisk: '#059669', // emerald-600
};
