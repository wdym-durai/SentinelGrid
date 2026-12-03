import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';

const BACKEND = 'https://sentinelgrid-2l30.onrender.com';

function HealthRow({ label, value, status, detail }) {
  const cfg = {
    ok:      { color: 'text-emerald-400', bg: 'bg-emerald-950', border: 'border-emerald-800' },
    warn:    { color: 'text-amber-400',   bg: 'bg-amber-950',   border: 'border-amber-800'   },
    error:   { color: 'text-red-400',     bg: 'bg-red-950',     border: 'border-red-800'      },
    mock:    { color: 'text-cyan-400',    bg: 'bg-cyan-950',    border: 'border-cyan-800'     },
    unknown: { color: 'text-sg-muted',    bg: 'bg-sg-dark',     border: 'border-sg-border'   },
  }[status] ?? { color: 'text-sg-muted', bg: 'bg-sg-dark', border: 'border-sg-border' };

  return (
    <div className="flex items-center justify-between py-3 border-b border-sg-border last:border-0">
      <div>
        <div className="text-sm text-sg-text font-medium">{label}</div>
        {detail && <div className="text-xs text-sg-muted mt-0.5">{detail}</div>}
      </div>
      <span className={`text-xs font-mono px-2.5 py-1 rounded border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
        {value}
      </span>
    </div>
  );
}

export default function HealthPage({ backendMode }) {
  const [ringStatus, setRingStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkRing = async () => {
    setChecking(true);
    try {
      const r = await fetch(`${BACKEND}/ring/status`);
      const d = await r.json();
      setRingStatus(d.ring);
    } catch {
      setRingStatus(null);
    }
    setChecking(false);
  };

  useEffect(() => { checkRing(); }, []);

  const isLive = backendMode !== 'unreachable' && backendMode !== 'connecting...';

  return (
    <div className="flex flex-col gap-5 p-5 page-enter">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-sg-text">System Health</h2>
        <Button size="sm" variant="secondary" loading={checking} onClick={checkRing}>
          <Icon name="refresh" className="w-3.5 h-3.5" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Core services */}
        <Card>
          <CardHeader><CardTitle>Core Services</CardTitle></CardHeader>
          <CardBody className="p-0 px-4">
            <HealthRow label="Frontend"       value="OK"           status="ok"    detail="React / Vite — running" />
            <HealthRow label="Backend API"    value={isLive ? 'OK' : 'UNREACHABLE'} status={isLive ? 'ok' : 'error'} detail={`${BACKEND}/health`} />
            <HealthRow label="Backend Mode"   value={backendMode.toUpperCase()} status={backendMode === 'AWS Mode' ? 'ok' : 'mock'} detail="Reported by /health" />
            <HealthRow label="Incident API"   value={isLive ? 'OK' : 'UNKNOWN'}   status={isLive ? 'ok' : 'unknown'} detail="GET /incidents" />
            <HealthRow label="Webhook Endpoint" value="READY"       status="ok"    detail="POST /ring/webhook — HMAC verified" />
          </CardBody>
        </Card>

        {/* AWS integration */}
        <Card>
          <CardHeader><CardTitle>AWS Integration</CardTitle></CardHeader>
          <CardBody className="p-0 px-4">
            <HealthRow label="DynamoDB"       value="NOT CONNECTED" status="mock"  detail="USE_AWS=false — in-memory mock store active" />
            <HealthRow label="S3 Evidence"    value="NOT CONNECTED" status="mock"  detail="S3 integration stubbed" />
            <HealthRow label="SNS Alerts"     value="NOT CONNECTED" status="mock"  detail="SNS integration stubbed" />
            <HealthRow label="AWS Credentials" value="NOT TESTED"   status="unknown" detail="Configure via AWS CLI" />
          </CardBody>
        </Card>

        {/* Ring integration */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Ring API Integration</CardTitle>
            <Badge variant={ringStatus?.integrationReady ? 'ring' : 'dismissed'}>
              {ringStatus?.integrationReady ? 'CONFIGURED' : 'NOT CONFIGURED'}
            </Badge>
          </CardHeader>
          <CardBody className="p-0 px-4">
            {ringStatus ? (
              <>
                {Object.entries(ringStatus.configuredVariables ?? {}).map(([key, val]) => (
                  <HealthRow key={key} label={key} value={val ? 'SET' : 'MISSING'} status={val ? 'ok' : 'error'} />
                ))}
                <HealthRow label="Linked Accounts"   value={String(ringStatus.linkedAccountCount ?? 0)}  status={ringStatus.linkedAccountCount > 0 ? 'ok' : 'warn'} />
                <HealthRow label="Unclaimed Tokens"  value={String(ringStatus.unclaimedTokenCount ?? 0)} status="unknown" />
              </>
            ) : (
              <HealthRow label="Ring Status API" value="UNAVAILABLE" status="error" detail="Could not reach /ring/status" />
            )}
          </CardBody>
        </Card>
      </div>

      <div className="text-xs text-sg-subtle bg-sg-panel border border-sg-border rounded-lg px-4 py-3">
        Services showing "NOT CONNECTED" or "MOCK" are stubbed and do not affect local prototype functionality.
        All incident data uses in-memory storage. No data is persisted between server restarts.
      </div>
    </div>
  );
}
