import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Icon from '../components/ui/Icons';
import Button from '../components/ui/Button';

const MOCK_DEVICES = [
  { id: 'CAM-001', label: 'Zone A — Main Entrance',    status: 'online',  events: 3 },
  { id: 'CAM-002', label: 'Zone B — North Perimeter',  status: 'online',  events: 1 },
  { id: 'CAM-003', label: 'Zone C — Parking Area',     status: 'online',  events: 0 },
  { id: 'CAM-004', label: 'Zone D — Server Room Entry', status: 'online', events: 2 },
  { id: 'CAM-005', label: 'Zone E — South Corridor',   status: 'offline', events: 0 },
  { id: 'CAM-006', label: 'Zone F — Loading Bay',      status: 'online',  events: 0 },
];

function FakeStream({ deviceId, active }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick(t => t + 1), 2000);
    return () => clearInterval(id);
  }, [active]);

  const noiseLines = Array.from({ length: 8 }, (_, i) => i);
  return (
    <div className="relative h-32 bg-sg-bg rounded-lg overflow-hidden border border-sg-border">
      <div className="absolute inset-0 flex flex-col justify-around px-2 py-1 opacity-20">
        {noiseLines.map(i => (
          <div key={i} className="h-px bg-cyan-500/60" style={{ width: `${30 + ((i * 17 + tick * 7) % 60)}%` }} />
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <Icon name="monitor" className="w-6 h-6 text-sg-subtle mx-auto" />
          <div className="text-xs text-sg-subtle mt-1 font-mono">{deviceId}</div>
        </div>
      </div>
      {active && (
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <span className="live-dot w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
          <span className="text-xs text-red-400 font-mono">SIM</span>
        </div>
      )}
    </div>
  );
}

export default function MonitorPage({ incidents }) {
  const [paused, setPaused] = useState(false);
  const [stream, setStream] = useState([]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const labels = ['Motion within zone', 'Object stationary', 'Boundary approach', 'Scene clear', 'Movement detected'];
      const cams   = MOCK_DEVICES.filter(d => d.status === 'online').map(d => d.id);
      const cam    = cams[Math.floor(Math.random() * cams.length)];
      setStream(prev => [{
        id: Date.now(),
        cam,
        msg: labels[Math.floor(Math.random() * labels.length)],
        ts: new Date().toLocaleTimeString(),
      }, ...prev].slice(0, 40));
    }, 1800);
    return () => clearInterval(id);
  }, [paused]);

  const recentIncidents = incidents.slice(0, 5);

  return (
    <div className="flex flex-col gap-5 p-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-sg-text">Live Monitor</h2>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="sim">SIMULATED FEED — NO LIVE CAMERAS CONNECTED</Badge>
          <Button size="sm" variant={paused ? 'primary' : 'secondary'} onClick={() => setPaused(p => !p)}>
            <Icon name={paused ? 'play' : 'eye'} className="w-3.5 h-3.5" />
            {paused ? 'Resume' : 'Pause'}
          </Button>
        </div>
      </div>

      {/* Device grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {MOCK_DEVICES.map(d => (
          <Card key={d.id}>
            <CardBody className="p-3">
              <FakeStream deviceId={d.id} active={d.status === 'online' && !paused} />
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-sg-text">{d.id}</div>
                  <div className="text-xs text-sg-muted truncate">{d.label}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={d.status === 'online' ? 'verified' : 'dismissed'}>
                    {d.status.toUpperCase()}
                  </Badge>
                  {d.events > 0 && <Badge variant="open">{d.events} events</Badge>}
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Event stream */}
        <Card>
          <CardHeader>
            <CardTitle>Simulated Event Stream</CardTitle>
            {!paused && <span className="live-dot w-2 h-2 rounded-full bg-red-500 inline-block" />}
          </CardHeader>
          <div className="h-56 overflow-y-auto">
            {stream.length === 0 ? (
              <div className="p-6 text-center text-sm text-sg-muted">Stream starting…</div>
            ) : stream.map(e => (
              <div key={e.id} className="flex items-center gap-3 px-4 py-2 border-b border-sg-border text-xs animate-fade-in">
                <span className="text-sg-muted font-mono flex-shrink-0">{e.ts}</span>
                <span className="text-cyan-400 font-mono flex-shrink-0">{e.cam}</span>
                <span className="text-sg-text">{e.msg}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent incidents */}
        <Card>
          <CardHeader><CardTitle>Recent Incidents</CardTitle></CardHeader>
          <div className="divide-y divide-sg-border">
            {recentIncidents.length === 0 ? (
              <div className="p-6 text-center text-sm text-sg-muted">No incidents yet.</div>
            ) : recentIncidents.map(inc => (
              <div key={inc.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm text-sg-text">{inc.title}</div>
                  <div className="text-xs text-sg-muted">{inc.location?.label}</div>
                </div>
                <Badge variant={{ OPEN:'open', VERIFIED:'verified', DISMISSED:'dismissed' }[inc.status] ?? 'low'}>
                  {inc.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
