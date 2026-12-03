import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';

function BarChart({ data, label, colorFn }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex flex-col gap-2">
      {data.map(d => (
        <div key={d.label} className="flex items-center gap-3">
          <span className="text-xs text-sg-muted w-28 truncate">{d.label}</span>
          <div className="flex-1 h-5 bg-sg-dark rounded overflow-hidden">
            <div
              className={`h-full rounded transition-all duration-500 ${colorFn(d)}`}
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
          <span className="text-xs text-sg-muted w-6 text-right font-mono">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ segments }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0;
  const r = 36, cx = 50, cy = 50, circumference = 2 * Math.PI * r;
  const arcs = segments.map(seg => {
    const dash = (seg.value / total) * circumference;
    const gap  = circumference - dash;
    const arc  = { ...seg, dash, gap, offset };
    offset += dash;
    return arc;
  });

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e2a3a" strokeWidth="12" />
        {arcs.map((arc, i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={arc.color} strokeWidth="12"
            strokeDasharray={`${arc.dash} ${arc.gap}`}
            strokeDashoffset={-arc.offset}
          />
        ))}
      </svg>
      <div className="flex flex-col gap-1.5">
        {segments.map(s => (
          <div key={s.label} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <span className="text-xs text-sg-muted">{s.label}</span>
            <span className="text-xs font-semibold ml-auto pl-4" style={{ color: s.color }}>{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage({ incidents }) {
  const stats = useMemo(() => {
    const bySeverity = ['CRITICAL','HIGH','MEDIUM','LOW'].map(s => ({
      label: s,
      value: incidents.filter(i => i.severity === s).length,
    }));
    const byType = ['Unusual Activity','Perimeter Proximity','Unattended Object','Restricted Area Access','Loitering Pattern'].map(t => ({
      label: t,
      value: incidents.filter(i => i.title.includes(t.split(' ')[0])).length,
    }));
    const byStatus = [
      { label: 'Open',      value: incidents.filter(i => i.status === 'OPEN').length,      color: '#f97316' },
      { label: 'Verified',  value: incidents.filter(i => i.status === 'VERIFIED').length,  color: '#10b981' },
      { label: 'Dismissed', value: incidents.filter(i => i.status === 'DISMISSED').length, color: '#64748b' },
    ];
    const sourceRing = incidents.filter(i => i.source === 'ring').length;
    const sourceSim  = incidents.filter(i => i.source !== 'ring').length;
    return { bySeverity, byType, byStatus, sourceRing, sourceSim };
  }, [incidents]);

  const sevColor = s => ({ CRITICAL:'bg-red-500', HIGH:'bg-orange-500', MEDIUM:'bg-amber-500', LOW:'bg-blue-500' }[s.label] ?? 'bg-cyan-500');

  return (
    <div className="flex flex-col gap-5 p-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-sg-text">Analytics</h2>
          <p className="text-sm text-sg-muted mt-0.5">Simulated incident analysis</p>
        </div>
        <Badge variant="mock">DEMO DATA — NOT REAL OPERATIONAL STATISTICS</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Status donut */}
        <Card>
          <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
          <CardBody>
            {incidents.length === 0 ? (
              <div className="text-sm text-sg-muted text-center py-6">No data yet</div>
            ) : (
              <DonutChart segments={stats.byStatus} />
            )}
          </CardBody>
        </Card>

        {/* Severity bars */}
        <Card>
          <CardHeader><CardTitle>Severity Breakdown</CardTitle></CardHeader>
          <CardBody>
            <BarChart data={stats.bySeverity} colorFn={sevColor} />
          </CardBody>
        </Card>

        {/* Source */}
        <Card>
          <CardHeader><CardTitle>Event Source</CardTitle></CardHeader>
          <CardBody>
            <DonutChart segments={[
              { label: 'Ring Device', value: stats.sourceRing, color: '#1a73e8' },
              { label: 'Simulated',   value: stats.sourceSim,  color: '#64748b' },
            ]} />
            <p className="text-xs text-sg-subtle mt-4 text-center">
              Ring device events arrive via HMAC-verified webhook.
            </p>
          </CardBody>
        </Card>

        {/* Type breakdown */}
        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader><CardTitle>Incident Type Frequency</CardTitle></CardHeader>
          <CardBody>
            <BarChart data={stats.byType} colorFn={() => 'bg-cyan-500'} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
