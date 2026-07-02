import React from 'react';
import { TenderNotice } from '../types';
import { Calendar, FileCheck, Award, Megaphone } from 'lucide-react';

interface Props {
  tender: TenderNotice;
}

// Ingested dates may be missing or unparseable; treat null/empty/invalid uniformly as "no date".
const parseDate = (value?: string): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

export const Timeline: React.FC<Props> = ({ tender }) => {
  const events = [
    { label: 'Published', date: tender.publishedAt, icon: <Megaphone className="w-4 h-4" />, color: 'bg-blue-500' },
    ...tender.corrigenda.map((c) => ({
      label: 'Corrigendum',
      date: c.publishedAt,
      icon: <FileCheck className="w-4 h-4" />,
      color: 'bg-amber-500',
    })),
    {
      label: 'Submission Deadline',
      date: tender.submissionEndAt,
      icon: <Calendar className="w-4 h-4" />,
      color: 'bg-slate-500',
    },
    ...(tender.aoc
      ? [
          {
            label: 'Awarded',
            date: tender.aoc.publishedAt,
            icon: <Award className="w-4 h-4" />,
            color: 'bg-emerald-500',
          },
        ]
      : []),
  ].sort((a, b) => {
    const dateA = parseDate(a.date);
    const dateB = parseDate(b.date);
    // Missing/unparseable dates sort to the end instead of scrambling the timeline.
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;
    return dateA.getTime() - dateB.getTime();
  });

  return (
    <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {events.map((event, idx) => {
        const date = parseDate(event.date);
        return (
          <div key={idx} className="relative">
            <div
              className={`absolute -left-6 top-1 w-4 h-4 rounded-full ring-4 ring-white flex items-center justify-center ${event.color} text-white`}
            >
              {event.icon}
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">
                {date ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
              </p>
              <h4 className="text-sm font-semibold text-slate-800">{event.label}</h4>
            </div>
          </div>
        );
      })}
    </div>
  );
};
