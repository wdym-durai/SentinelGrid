import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import { INCIDENT_TYPES } from '../state/useAppState';

export default function SimulatorPage({ onCreateIncident, onResetDemo, demoRunning }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const selected = INCIDENT_TYPES[selectedIdx];

  const handleTrigger = async () => {
    setLoading(true);
    setLastResult(null);
    const inc = await onCreateIncident(selected);
    setLastResult(inc ? { ok: true, id: inc.id } : { ok: false });
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-5 p-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-sg-text">Activity Simulator</h2>
          <p className="text-sm text-sg-muted mt-0.5">Generate simulated safety events for demonstration</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="sim">SIMULATED INPUT</Badge>
          <Badge variant="mock">NOT LIVE CAMERAS</Badge>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-950/40 border border-amber-900 rounded-xl px-4 py-3 text-sm text-amber-300">
        ⚠ Events generated here are entirely simulated. No real cameras or detection systems are connected.
        This panel exists solely for demonstration purposes.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Event type picker */}
        <Card>
          <CardHeader><CardTitle>Event Type</CardTitle></CardHeader>
          <CardBody className="flex flex-col gap-2">
            {INCIDENT_TYPES.map((t, i) => (
              <button key={i} onClick={() => setSelectedIdx(i)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${
                  i === selectedIdx
                    ? 'bg-cyan-950/40 border-cyan-700 text-cyan-300'
                    : 'border-sg-border hover:bg-sg-hover text-sg-text'
                }`}>
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  t.severity === 'HIGH' ? 'bg-orange-500' : t.severity === 'MEDIUM' ? 'bg-amber-500' : 'bg-blue-500'
                }`} />
                <span className="text-sm font-medium flex-1">{t.label}</span>
                <Badge variant={t.severity.toLowerCase()}>{t.severity}</Badge>
              </button>
            ))}
          </CardBody>
        </Card>

        {/* Event preview */}
        <Card>
          <CardHeader><CardTitle>Event Preview</CardTitle></CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              {[
                { label: 'Event Type', value: selected.label },
                { label: 'Camera ID',  value: selected.cameraId },
                { label: 'Location',   value: selected.location.label },
                { label: 'Severity',   value: selected.severity },
              ].map(r => (
                <div key={r.label} className="bg-sg-elevated rounded-lg px-3 py-2 flex items-center justify-between">
                  <span className="text-xs text-sg-muted">{r.label}</span>
                  <span className="text-sm text-sg-text font-medium">{r.value}</span>
                </div>
              ))}
            </div>

            {lastResult && (
              <div className={`text-sm px-3 py-2.5 rounded-lg border ${
                lastResult.ok
                  ? 'bg-emerald-950 border-emerald-800 text-emerald-400'
                  : 'bg-red-950 border-red-800 text-red-400'
              }`}>
                {lastResult.ok ? `✓ Incident created: ${lastResult.id?.slice(-8)}` : '✕ Failed to create incident'}
              </div>
            )}

            <div className="flex gap-3 mt-auto">
              <Button variant="primary" size="lg" className="flex-1" loading={loading} onClick={handleTrigger}>
                <Icon name="bolt" className="w-4 h-4" />
                Generate Event
              </Button>
              <Button variant="ghost" size="lg" onClick={onResetDemo}>
                <Icon name="refresh" className="w-4 h-4" />
              </Button>
            </div>

            <p className="text-xs text-sg-subtle text-center leading-relaxed">
              Generated events appear in the Incident Center and Overview dashboard.
              All events require human operator verification.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
