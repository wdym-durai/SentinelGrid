/**
 * useAppState — central shared state hook for SentinelGrid
 *
 * Owns: incidents, logs, toasts, demo mode
 * All pages read from and write to this single source of truth.
 */
import { useState, useCallback, useRef } from 'react';

const BACKEND = 'https://sentinelgrid-2l30.onrender.com';

// ── Deterministic mock data helpers ─────────────────────────────────────────
let _riskCounter = 0;
export function mockRiskScore(severity) {
  _riskCounter++;
  const base = { HIGH: 75, MEDIUM: 45, LOW: 20, CRITICAL: 92 }[severity] ?? 50;
  return Math.min(99, base + ((_riskCounter * 7) % 18));
}

export const INCIDENT_TYPES = [
  { label: 'Unusual Activity',       severity: 'HIGH',   cameraId: 'CAM-001', location: { lat: 40.7128, lng: -74.006,  label: 'Zone A — Main Entrance' },     evidenceUrl: '/sample-evidence/sample1.svg' },
  { label: 'Perimeter Proximity',    severity: 'MEDIUM', cameraId: 'CAM-002', location: { lat: 40.7158, lng: -74.009,  label: 'Zone B — North Perimeter' },    evidenceUrl: '/sample-evidence/sample2.svg' },
  { label: 'Unattended Object',      severity: 'MEDIUM', cameraId: 'CAM-003', location: { lat: 40.7100, lng: -74.003,  label: 'Zone C — Parking Area' },       evidenceUrl: '/sample-evidence/sample3.svg' },
  { label: 'Restricted Area Access', severity: 'HIGH',   cameraId: 'CAM-004', location: { lat: 40.7140, lng: -74.013,  label: 'Zone D — Server Room Entry' },  evidenceUrl: '/sample-evidence/sample1.svg' },
  { label: 'Loitering Pattern',      severity: 'LOW',    cameraId: 'CAM-005', location: { lat: 40.7090, lng: -73.998,  label: 'Zone E — South Corridor' },     evidenceUrl: '/sample-evidence/sample2.svg' },
];

export function triggerExplanation(type, severity) {
  const map = {
    'Unusual Activity':       `Predefined motion pattern detected in Zone A. Exceeds baseline threshold for time-of-day model. Severity: ${severity}.`,
    'Perimeter Proximity':    `Object trajectory approached restricted boundary at Zone B. Distance threshold breached. Severity: ${severity}.`,
    'Unattended Object':      `Stationary object detected for extended period in Zone C. No associated owner present. Severity: ${severity}.`,
    'Restricted Area Access': `Entry event detected at Zone D access point outside of authorised hours. Severity: ${severity}.`,
    'Loitering Pattern':      `Repeated movement pattern detected in Zone E corridor over ${3 + Math.round(Math.random()*7)} minutes. Severity: ${severity}.`,
  };
  return map[type] ?? `Predefined safety-related event flagged for human verification. Severity: ${severity}.`;
}

export function useAppState() {
  const [incidents, setIncidents]           = useState([]);
  const [logs, setLogs]                     = useState([]);
  const [toasts, setToasts]                 = useState([]);
  const [loading, setLoading]               = useState(true);
  const [backendMode, setBackendMode]       = useState('connecting...');
  const [demoRunning, setDemoRunning]       = useState(false);
  const demoRef                             = useRef(null);

  // ── Toast notifications ───────────────────────────────────────────────────
  const addToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Activity log ──────────────────────────────────────────────────────────
  const addLog = useCallback((type, incident, operator = null) => {
    setLogs(prev => [{
      id: `${Date.now()}-${Math.random()}`,
      type,
      incidentTitle: incident.title,
      operator,
      timestamp: new Date().toISOString(),
    }, ...prev]);
  }, []);

  // ── Fetch incidents from backend ──────────────────────────────────────────
  const fetchIncidents = useCallback(async () => {
    try {
      const r = await fetch(`${BACKEND}/incidents`);
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      const fetched = (d.incidents || []).map(i => ({
        ...i,
        riskScore: mockRiskScore(i.severity),
        triggerReason: triggerExplanation(i.title.replace(' Detected','').replace(' Alert','').replace(' Flagged','').trim(), i.severity),
      }));
      setIncidents(fetched);
      setLogs(prev => {
        if (prev.length > 0) return prev;
        return fetched.map(inc => ({
          id: `seed-${inc.id}`,
          type: inc.status === 'VERIFIED' ? 'verified' : inc.status === 'DISMISSED' ? 'dismissed' : 'preloaded',
          incidentTitle: inc.title,
          operator: inc.verifiedBy || null,
          timestamp: inc.createdAt,
        }));
      });
    } catch {
      // silent — error shown via backendMode
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Create incident (simulator) ───────────────────────────────────────────
  const createIncident = useCallback(async (eventType) => {
    try {
      const r = await fetch(`${BACKEND}/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType:   eventType.label,
          severity:    eventType.severity,
          cameraId:    eventType.cameraId,
          location:    eventType.location,
          evidenceUrl: eventType.evidenceUrl,
        }),
      });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      const enriched = {
        ...d.incident,
        riskScore: mockRiskScore(d.incident.severity),
        triggerReason: triggerExplanation(eventType.label, d.incident.severity),
      };
      setIncidents(prev => [enriched, ...prev]);
      addLog('created', enriched);
      addToast(`Incident created: ${enriched.title}`, 'warning');
      return enriched;
    } catch {
      addToast('Failed to create incident — is backend running?', 'error');
      return null;
    }
  }, [addLog, addToast]);

  // ── Verify / Dismiss incident ─────────────────────────────────────────────
  const updateIncident = useCallback(async (id, action, operatorName = 'Operator 1') => {
    try {
      const r = await fetch(`${BACKEND}/incidents/${id}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, operatorName }),
      });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      const updated = { ...d.incident, riskScore: mockRiskScore(d.incident.severity) };
      setIncidents(prev => prev.map(i => i.id === id ? updated : i));
      addLog(action === 'VERIFIED' ? 'verified' : 'dismissed', updated, operatorName);
      addToast(`Incident ${action.toLowerCase()}.`, action === 'VERIFIED' ? 'success' : 'info');
      return updated;
    } catch {
      addToast('Failed to update incident.', 'error');
      return null;
    }
  }, [addLog, addToast]);

  // ── Fetch backend health ──────────────────────────────────────────────────
  const fetchHealth = useCallback(() => {
    fetch(`${BACKEND}/health`)
      .then(r => r.json())
      .then(d => setBackendMode(d.mode || 'Unknown'))
      .catch(() => setBackendMode('unreachable'));
  }, []);

  // ── Demo Story Mode ───────────────────────────────────────────────────────
  const startDemo = useCallback(async () => {
    if (demoRunning) return;
    setDemoRunning(true);
    addLog('demo_start', { title: 'Demo Story Mode started' });
    addToast('Demo Story Mode activated', 'info');

    const steps = [
      async () => {
        addToast('Step 1 — Perimeter proximity event detected', 'warning');
        return createIncident(INCIDENT_TYPES[1]);
      },
      async (inc) => {
        if (!inc) return null;
        addToast('Step 2 — Related restricted-area event detected', 'warning');
        return createIncident(INCIDENT_TYPES[3]);
      },
      async (inc) => {
        if (!inc) return null;
        addToast('Step 3 — Operator reviewing incident…', 'info');
        await delay(1500);
        return inc;
      },
      async (inc) => {
        if (!inc) return null;
        addToast('Step 4 — Operator verifies incident', 'success');
        return updateIncident(inc.id, 'VERIFIED', 'Demo Operator');
      },
    ];

    let prev = null;
    for (const step of steps) {
      prev = await step(prev);
      await delay(2200);
    }

    addToast('Demo complete. Dashboard updated.', 'success');
    addLog('demo_end', { title: 'Demo Story Mode completed' });
    setDemoRunning(false);
  }, [demoRunning, createIncident, updateIncident, addLog, addToast]);

  const stopDemo = useCallback(() => {
    setDemoRunning(false);
    if (demoRef.current) clearTimeout(demoRef.current);
  }, []);

  const resetDemo = useCallback(async () => {
    stopDemo();
    await fetchIncidents();
    setLogs([]);
    addToast('Demo data reset.', 'info');
  }, [stopDemo, fetchIncidents, addToast]);

  return {
    incidents, setIncidents,
    logs, addLog,
    toasts, addToast, dismissToast,
    loading, backendMode, setBackendMode,
    demoRunning,
    fetchIncidents, fetchHealth,
    createIncident, updateIncident,
    startDemo, stopDemo, resetDemo,
  };
}

function delay(ms) { return new Promise(res => setTimeout(res, ms)); }
