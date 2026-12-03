import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';

export default function EvidencePage({ incidents }) {
  const [preview, setPreview] = useState(null);

  const evidenceItems = incidents
    .filter(i => i.evidenceUrl)
    .map((i, idx) => ({
      id: `EV-${String(idx + 1).padStart(4, '0')}`,
      incidentId: i.id,
      incidentTitle: i.title,
      type: 'Image (SVG)',
      url: i.evidenceUrl,
      timestamp: i.createdAt,
      status: i.status,
      size: '~18 KB',
    }));

  return (
    <div className="flex flex-col gap-5 p-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-sg-text">Evidence Vault</h2>
          <p className="text-sm text-sg-muted mt-0.5">Simulated evidence records associated with incidents</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="sim">SIMULATED EVIDENCE</Badge>
          <Badge variant="mock">LOCAL STORAGE</Badge>
        </div>
      </div>

      <div className="bg-amber-950/40 border border-amber-900 rounded-xl px-4 py-3 text-sm text-amber-300">
        Evidence shown here is simulated SVG imagery. In production, real evidence would be stored in Amazon S3
        and retrieved via presigned URLs. AWS S3 integration is stubbed and not currently connected.
      </div>

      {evidenceItems.length === 0 ? (
        <Card>
          <CardBody>
            <div className="py-12 text-center">
              <Icon name="evidence" className="w-10 h-10 text-sg-subtle mx-auto mb-3" />
              <p className="text-sg-muted text-sm">No evidence records yet.</p>
              <p className="text-xs text-sg-subtle mt-1">Generate incidents using the Activity Simulator.</p>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {evidenceItems.map(e => (
            <Card key={e.id} className="cursor-pointer hover:border-sg-border-2 transition-colors" onClick={() => setPreview(e)}>
              <div className="relative">
                <img src={e.url} alt={e.incidentTitle} className="w-full h-36 object-cover rounded-t-xl"
                  onError={el => { el.target.style.display='none'; }} />
                <div className="absolute top-2 right-2">
                  <Badge variant="sim">SIM</Badge>
                </div>
              </div>
              <CardBody className="pt-3">
                <div className="text-xs font-mono text-sg-muted">{e.id}</div>
                <div className="text-sm text-sg-text font-medium mt-0.5 truncate">{e.incidentTitle}</div>
                <div className="mt-2 flex items-center justify-between text-xs text-sg-muted">
                  <span>{e.type}</span>
                  <span>{e.size}</span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-sg-subtle">{new Date(e.timestamp).toLocaleString()}</span>
                  <Badge variant={{ OPEN:'open', VERIFIED:'verified', DISMISSED:'dismissed' }[e.status] ?? 'low'}>{e.status}</Badge>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center palette-backdrop" onClick={() => setPreview(null)}>
          <div className="bg-sg-panel border border-sg-border-2 rounded-2xl shadow-elevated max-w-2xl w-full mx-4 overflow-hidden animate-fade-in"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-sg-border">
              <div>
                <div className="font-semibold text-sg-text">{preview.id}</div>
                <div className="text-xs text-sg-muted">{preview.incidentTitle}</div>
              </div>
              <button onClick={() => setPreview(null)} className="text-sg-muted hover:text-sg-text">
                <Icon name="xmark" className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <img src={preview.url} alt="Evidence" className="w-full rounded-lg border border-sg-border" />
              <div className="mt-3 flex items-center gap-3">
                <Badge variant="sim">SIMULATED EVIDENCE</Badge>
                <span className="text-xs text-sg-muted">{preview.type} · {preview.size}</span>
                <span className="text-xs text-sg-muted ml-auto">{new Date(preview.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
