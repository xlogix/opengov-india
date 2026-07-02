import React from 'react';
import { TenderNotice } from '../types';
import { Calendar, FileCheck, Award, Megaphone } from 'lucide-react';

interface Props {
  tender: TenderNotice;
}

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
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    // Ingested dates can be unparseable; push NaN to the end instead of letting it scramble the sort.
    if (isNaN(timeA) && isNaN(timeB)) return 0;
    if (isNaN(timeA)) return 1;
    if (isNaN(timeB)) return -1;
    return timeA - timeB;
  });

  return (
    <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {events.map((event, idx) => (
        <div key={idx} className="relative">
          <div
            className={`absolute -left-6 top-1 w-4 h-4 rounded-full ring-4 ring-white flex items-center justify-center ${event.color} text-white`}
          >
            {event.icon}
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              {isNaN(new Date(event.date).getTime())
                ? 'N/A'
                : new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
            <h4 className="text-sm font-semibold text-slate-800">{event.label}</h4>
          </div>
        </div>
      ))}
    </div>
  );
};
