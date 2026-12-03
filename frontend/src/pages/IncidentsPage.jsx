import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MapView from '../components/MapView';

const SEV_COLOR = { CRITICAL:'text-red-400', HIGH:'text-orange-400', MEDIUM:'text-amber-400', LOW:'text-blue-400' };
const STATUS_VARIANT = { OPEN:'open', VERIFIED:'verified', DISMISSED:'dismissed', UNDER_REVIEW:'review' };

function IncidentDrawer({ incident, onClose, onUpdate }) {
  const [verifying, setVerifying] = useState(false);
  const [note, setNote] = useState('');

  if (!incident) return null;

  const handleAction = async (action) => {
    setVerifying(true);
    await onUpdate(incident.id, action);
    setVerifying(false);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end" onClick={onClose}>
      <div className="w-full max-w-xl h-full bg-sg-panel border-l border-sg-border shadow-elevated overflow-y-auto animate-slide-in"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-sg-border sticky top-0 bg-sg-panel z-10">
          <div>
            <h2 className="text-base font-semibold text-sg-text">{incident.title}</h2>
            <p className="text-xs text-sg-muted font-mono mt-0.5">{incident.id}</p>
          </div>
          <button onClick={onClose} className="text-sg-muted hover:text-sg-text p-1">
            <Icon name="xmark" className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={incident.severity?.toLowerCase() ?? 'low'}>{incident.severity}</Badge>
            <Badge variant={STATUS_VARIANT[incident.status] ?? 'low'}>{incident.status}</Badge>
            {incident.source === 'ring' ? <Badge variant="ring">RING DEVICE</Badge> : <Badge variant="sim">SIMULATED</Badge>}
          </div>

          {/* Trigger explanation */}
          {incident.triggerReason && (
            <div className="bg-sg-elevated border border-sg-border rounded-lg p-3">
              <div className="text-xs text-sg-subtle uppercase tracking-widest mb-1">Why This Alert Was Generated</div>
              <p className="text-sm text-sg-text leading-relaxed">{incident.triggerReason}</p>
              {incident.riskScore && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-sg-muted">Simulated Risk Score:</span>
                  <span className={`text-sm font-bold ${incident.riskScore >= 70 ? 'text-orange-400' : incident.riskScore >= 40 ? 'text-amber-400' : 'text-blue-400'}`}>
                    {incident.riskScore}
                  </span>
                  <span className="text-xs text-sg-subtle">/100</span>
                  <Badge variant="mock">DEMO DATA</Badge>
                </div>
              )}
            </div>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Camera', value: incident.cameraId },
              { label: 'Created', value: new Date(incident.createdAt).toLocaleString() },
              { label: 'Updated', value: new Date(incident.updatedAt).toLocaleString() },
              { label: 'Reviewed by', value: incident.verifiedBy ?? '—' },
            ].map(r => (
              <div key={r.label} className="bg-sg-elevated rounded-lg px-3 py-2">
                <div className="text-xs text-sg-muted mb-0.5">{r.label}</div>
                <div className="text-sm text-sg-text font-mono truncate">{r.value}</div>
              </div>
            ))}
            <div className="col-span-2 bg-sg-elevated rounded-lg px-3 py-2">
              <div className="text-xs text-sg-muted mb-0.5">Location</div>
              <div className="text-sm text-sg-text">📍 {incident.location?.label ?? '—'}</div>
            </div>
          </div>

          {/* Map */}
          {incident.location?.lat && (
            <div>
              <div className="text-xs text-sg-subtle uppercase tracking-widest mb-2">Location</div>
              <MapView location={incident.location} />
            </div>
          )}

          {/* Evidence */}
          <div>
            <div className="text-xs text-sg-subtle uppercase tracking-widest mb-2">
              Evidence <Badge variant="sim" className="ml-1">SIMULATED</Badge>
            </div>
            {incident.evidenceUrl ? (
              <div className="bg-sg-elevated border border-sg-border rounded-lg overflow-hidden">
                <img src={incident.evidenceUrl} alt="Simulated evidence" className="w-full object-cover max-h-44"
                  onError={e => { e.target.style.display='none'; }} />
              </div>
            ) : (
              <div className="h-20 bg-sg-elevated border border-sg-border rounded-lg flex items-center justify-center text-sg-muted text-sm">
                No evidence attached
              </div>
            )}
          </div>

          {/* Operator note */}
          <div>
            <div className="text-xs text-sg-subtle uppercase tracking-widest mb-2">Operator Note</div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Add a note (not persisted in this prototype)…"
              rows={2}
              className="w-full bg-sg-elevated border border-sg-border rounded-lg px-3 py-2 text-sm text-sg-text placeholder-sg-muted outline-none focus:border-cyan-700 resize-none"
            />
          </div>

          {/* Verification controls */}
          <div className="bg-sg-elevated border border-sg-border rounded-xl p-4">
            <div className="text-xs text-sg-subtle uppercase tracking-widest mb-3">Human Verification Required</div>
            {incident.status === 'OPEN' || incident.status === 'UNDER_REVIEW' ? (
              <div className="flex gap-3">
                <Button variant="success" size="md" className="flex-1" loading={verifying}
                  onClick={() => handleAction('VERIFIED')}>
                  <Icon name="check" className="w-4 h-4" /> Verify Incident
                </Button>
                <Button variant="secondary" size="md" className="flex-1" loading={verifying}
                  onClick={() => handleAction('DISMISSED')}>
                  <Icon name="xmark" className="w-4 h-4" /> Dismiss
                </Button>
              </div>
            ) : (
              <div className={`text-center py-3 rounded-lg text-sm font-semibold border ${
                incident.status === 'VERIFIED'
                  ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {incident.status === 'VERIFIED' ? `✓ Verified by ${incident.verifiedBy}` : `✕ Dismissed by ${incident.verifiedBy}`}
              </div>
            )}
            <p className="text-xs text-sg-subtle mt-2 text-center">
              All incidents require human review. No automatic action is taken.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function IncidentsPage({ incidents, loading, onUpdate }) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [sortKey, setSortKey] = useState('createdAt');
  const [page, setPage] = useState(0);
  const PER_PAGE = 10;

  const filtered = useMemo(() => {
    return incidents
      .filter(i => filterStatus === 'ALL' || i.status === filterStatus)
      .filter(i => filterSeverity === 'ALL' || i.severity === filterSeverity)
      .filter(i => !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.id.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => sortKey === 'createdAt' ? new Date(b.createdAt) - new Date(a.createdAt) : a.severity.localeCompare(b.severity));
  }, [incidents, search, filterStatus, filterSeverity, sortKey]);

  const paged = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  return (
    <div className="flex flex-col gap-4 p-5 page-enter">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-sg-text">Incident Center</h2>
        <Badge variant="mock">LOCAL MOCK MODE</Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardBody className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Icon name="search" className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-sg-muted" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search incidents…"
              className="w-full bg-sg-dark border border-sg-border rounded-lg pl-9 pr-3 py-2 text-sm text-sg-text placeholder-sg-muted outline-none focus:border-cyan-700" />
          </div>
          {[
            { label: 'Status', key: 'status', val: filterStatus, set: setFilterStatus, opts: ['ALL','OPEN','VERIFIED','DISMISSED'] },
            { label: 'Severity', key: 'sev', val: filterSeverity, set: setFilterSeverity, opts: ['ALL','CRITICAL','HIGH','MEDIUM','LOW'] },
          ].map(f => (
            <select key={f.key} value={f.val} onChange={e => f.set(e.target.value)}
              className="bg-sg-dark border border-sg-border text-sg-text text-sm rounded-lg px-3 py-2 outline-none focus:border-cyan-700">
              {f.opts.map(o => <option key={o}>{o}</option>)}
            </select>
          ))}
          <select value={sortKey} onChange={e => setSortKey(e.target.value)}
            className="bg-sg-dark border border-sg-border text-sg-text text-sm rounded-lg px-3 py-2 outline-none focus:border-cyan-700">
            <option value="createdAt">Sort: Newest</option>
            <option value="severity">Sort: Severity</option>
          </select>
        </CardBody>
      </Card>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-4 flex flex-col gap-2">{[1,2,3,4,5].map(i=><div key={i} className="skeleton h-10 rounded"/>)}</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Icon name="incidents" className="w-10 h-10 text-sg-subtle mx-auto mb-3" />
              <p className="text-sg-muted text-sm">No incidents match the current filters.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-sg-border">
                  {['ID','Type','Location','Severity','Risk','Status','Source','Time',''].map(h => (
                    <th key={h} className="px-4 py-3 text-xs text-sg-subtle uppercase tracking-widest font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map(inc => (
                  <tr key={inc.id} onClick={() => setSelected(inc)}
                    className="border-b border-sg-border hover:bg-sg-hover transition-colors cursor-pointer">
                    <td className="px-4 py-3 text-xs font-mono text-sg-muted">{inc.id.slice(-8)}</td>
                    <td className="px-4 py-3 text-sm text-sg-text max-w-40 truncate">{inc.title}</td>
                    <td className="px-4 py-3 text-xs text-sg-muted max-w-32 truncate">{inc.location?.label ?? '—'}</td>
                    <td className={`px-4 py-3 text-xs font-semibold ${SEV_COLOR[inc.severity] ?? 'text-sg-muted'}`}>{inc.severity}</td>
                    <td className="px-4 py-3 text-xs font-mono text-sg-muted">{inc.riskScore ?? '—'}</td>
                    <td className="px-4 py-3"><Badge variant={STATUS_VARIANT[inc.status] ?? 'low'}>{inc.status}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={inc.source === 'ring' ? 'ring' : 'sim'}>{inc.source === 'ring' ? 'RING' : 'SIM'}</Badge></td>
                    <td className="px-4 py-3 text-xs text-sg-muted font-mono whitespace-nowrap">{new Date(inc.createdAt).toLocaleTimeString()}</td>
                    <td className="px-4 py-3">
                      <Button size="xs" variant="ghost"><Icon name="eye" className="w-3.5 h-3.5" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-sg-border">
            <span className="text-xs text-sg-muted">{filtered.length} incidents</span>
            <div className="flex items-center gap-2">
              <Button size="xs" variant="ghost" disabled={page === 0} onClick={() => setPage(p=>p-1)}>
                <Icon name="chevronLeft" className="w-3.5 h-3.5" />
              </Button>
              <span className="text-xs text-sg-muted">Page {page+1} of {totalPages}</span>
              <Button size="xs" variant="ghost" disabled={page >= totalPages-1} onClick={() => setPage(p=>p+1)}>
                <Icon name="chevronRight" className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Drawer */}
      <IncidentDrawer incident={selected} onClose={() => setSelected(null)} onUpdate={onUpdate} />
    </div>
  );
}
