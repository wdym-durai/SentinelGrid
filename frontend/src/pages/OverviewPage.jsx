import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MapView from '../components/MapView';

function KpiCard({ label, value, icon, color, sub }) {
  const colors = {
    orange: 'text-orange-400 bg-orange-950/40 border-orange-900',
    emerald:'text-emerald-400 bg-emerald-950/40 border-emerald-900',
    slate:  'text-slate-400 bg-slate-800/40 border-slate-700',
    cyan:   'text-cyan-400 bg-cyan-950/40 border-cyan-900',
    violet: 'text-violet-400 bg-violet-950/40 border-violet-900',
  };
  const c = colors[color] ?? colors.cyan;
  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border ${c} animate-fade-in`}>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${c} border`}>
        <Icon name={icon} className="w-5 h-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-sg-text leading-none">{value}</div>
        <div className="text-xs text-sg-muted mt-0.5">{label}</div>
        {sub && <div className="text-xs text-sg-subtle mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

function SeverityBar({ incidents }) {
  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  incidents.forEach(i => { if (counts[i.severity] !== undefined) counts[i.severity]++; });
  const total = incidents.length || 1;
  const bars = [
    { label: 'Critical', key: 'CRITICAL', color: 'bg-red-500',    text: 'text-red-400' },
    { label: 'High',     key: 'HIGH',     color: 'bg-orange-500', text: 'text-orange-400' },
    { label: 'Medium',   key: 'MEDIUM',   color: 'bg-amber-500',  text: 'text-amber-400' },
    { label: 'Low',      key: 'LOW',      color: 'bg-blue-500',   text: 'text-blue-400' },
  ];
  return (
    <div className="flex flex-col gap-2">
      {bars.map(b => (
        <div key={b.key} className="flex items-center gap-3">
          <span className={`text-xs w-14 ${b.text}`}>{b.label}</span>
          <div className="flex-1 h-2 bg-sg-dark rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${b.color}`}
              style={{ width: `${(counts[b.key] / total) * 100}%` }}
            />
          </div>
          <span className="text-xs text-sg-muted w-4 text-right">{counts[b.key]}</span>
        </div>
      ))}
    </div>
  );
}

function RecentIncidentRow({ incident, onSelect }) {
  const severityColor = { HIGH: 'text-orange-400', MEDIUM: 'text-amber-400', LOW: 'text-blue-400', CRITICAL: 'text-red-400' };
  const statusVariant = { OPEN: 'open', VERIFIED: 'verified', DISMISSED: 'dismissed' };
  return (
    <tr
      onClick={() => onSelect(incident)}
      className="border-b border-sg-border hover:bg-sg-hover transition-colors cursor-pointer"
    >
      <td className="px-4 py-2.5 text-xs font-mono text-sg-muted">{incident.id.slice(-8)}</td>
      <td className="px-4 py-2.5 text-sm text-sg-text">{incident.title}</td>
      <td className="px-4 py-2.5 text-xs text-sg-muted truncate max-w-32">{incident.location?.label ?? '—'}</td>
      <td className={`px-4 py-2.5 text-xs font-semibold ${severityColor[incident.severity] ?? 'text-sg-muted'}`}>{incident.severity}</td>
      <td className="px-4 py-2.5 text-xs font-mono text-sg-muted">{incident.riskScore ?? '—'}</td>
      <td className="px-4 py-2.5"><Badge variant={statusVariant[incident.status] ?? 'low'}>{incident.status}</Badge></td>
      <td className="px-4 py-2.5 text-xs text-sg-muted font-mono">{new Date(incident.createdAt).toLocaleTimeString()}</td>
    </tr>
  );
}

export default function OverviewPage({ incidents, loading, onNavigate, onStartDemo, demoRunning }) {
  const [selectedMapIncident, setSelectedMapIncident] = useState(null);

  const open      = incidents.filter(i => i.status === 'OPEN').length;
  const verified  = incidents.filter(i => i.status === 'VERIFIED').length;
  const dismissed = incidents.filter(i => i.status === 'DISMISSED').length;
  const review    = incidents.filter(i => i.status === 'UNDER_REVIEW').length;
  const mapIncident = selectedMapIncident ?? incidents.find(i => i.location?.lat);

  return (
    <div className="flex flex-col gap-5 p-5 page-enter">

      {/* Hero header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-sg-text tracking-tight">SENTINELGRID</h2>
          <p className="text-sm text-sg-muted mt-0.5">AI Safety Operations · <span className="text-sg-subtle">Situational awareness. Human-led response.</span></p>
          <div className="mt-2">
            <Badge variant="mock">LOCAL MOCK MODE — DEMO DATA</Badge>
          </div>
        </div>
        <Button
          variant="demo"
          size="lg"
          loading={demoRunning}
          onClick={onStartDemo}
          className="gap-2"
        >
          <Icon name="play" className="w-4 h-4" />
          {demoRunning ? 'Demo Running…' : 'Start Demo'}
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KpiCard label="Total Incidents" value={incidents.length} icon="incidents" color="cyan" />
        <KpiCard label="Open"            value={open}             icon="bolt"      color="orange" />
        <KpiCard label="Under Review"    value={review}           icon="eye"       color="violet" />
        <KpiCard label="Verified"        value={verified}         icon="check"     color="emerald" />
        <KpiCard label="Dismissed"       value={dismissed}        icon="xmark"     color="slate" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Map */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Operational Map</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="mock">SIMULATED LOCATIONS</Badge>
                {incidents.length > 0 && (
                  <select
                    className="text-xs bg-sg-dark border border-sg-border text-sg-muted rounded px-2 py-1 outline-none"
                    onChange={e => setSelectedMapIncident(incidents.find(i => i.id === e.target.value))}
                  >
                    {incidents.filter(i => i.location?.lat).map(i => (
                      <option key={i.id} value={i.id}>{i.title.slice(0,30)} — {i.location.label}</option>
                    ))}
                  </select>
                )}
              </div>
            </CardHeader>
            <CardBody className="p-0">
              {mapIncident?.location?.lat ? (
                <MapView location={mapIncident.location} />
              ) : (
                <div className="h-60 flex items-center justify-center text-sg-muted text-sm">
                  No location data available
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Severity distribution */}
        <Card>
          <CardHeader><CardTitle>Severity Distribution</CardTitle></CardHeader>
          <CardBody>
            {loading ? (
              <div className="flex flex-col gap-3">{[1,2,3,4].map(i=><div key={i} className="skeleton h-4 rounded"/>)}</div>
            ) : (
              <SeverityBar incidents={incidents} />
            )}
            <div className="mt-4 pt-4 border-t border-sg-border">
              <div className="text-xs text-sg-muted">Status breakdown</div>
              <div className="mt-2 flex flex-col gap-1.5">
                {[
                  { label: 'Open',      val: open,      color: 'text-orange-400' },
                  { label: 'Verified',  val: verified,  color: 'text-emerald-400' },
                  { label: 'Dismissed', val: dismissed, color: 'text-slate-400' },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between text-xs">
                    <span className="text-sg-muted">{r.label}</span>
                    <span className={`font-semibold ${r.color}`}>{r.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent incidents table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Incidents</CardTitle>
          <Button size="xs" variant="ghost" onClick={() => onNavigate('incidents')}>
            View all <Icon name="chevronRight" className="w-3 h-3" />
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-4 flex flex-col gap-2">{[1,2,3].map(i=><div key={i} className="skeleton h-8 rounded"/>)}</div>
          ) : incidents.length === 0 ? (
            <div className="p-8 text-center text-sm text-sg-muted">
              No incidents yet. Use the simulator to generate events.
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-sg-border">
                  {['ID','Type','Location','Severity','Risk','Status','Time'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-xs text-sg-subtle uppercase tracking-widest font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {incidents.slice(0,8).map(inc => (
                  <RecentIncidentRow key={inc.id} incident={inc} onSelect={() => onNavigate('incidents')} />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Disclaimer */}
      <div className="text-xs text-sg-subtle bg-sg-panel border border-sg-border rounded-lg px-4 py-3 leading-relaxed">
        ⚠ SentinelGrid flags predefined safety-related events for <strong className="text-sg-muted">human verification only</strong>.
        It does not automatically determine criminal activity, dispatch emergency services, or guarantee crime prevention.
        All data shown is simulated for demonstration purposes.
      </div>
    </div>
  );
}
