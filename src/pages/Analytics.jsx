import React, { useMemo } from 'react';
import { useTracking } from '../context/TrackingContext';
import { questions } from '../data/questions';

export function Analytics() {
  const { trackingData } = useTracking();

  const stats = useMemo(() => {
    let total = questions.length;
    let solved = 0;
    let revisedToday = 0;
    let neverRevised = 0;
    let highlyRevised = 0; // > 5 times

    const today = new Date().toISOString().split('T')[0];

    const sortedByRevision = [];
    const recentlySolved = [];

    questions.forEach(q => {
      const d = trackingData[q.id] || {};
      
      if (d.solved) {
        solved++;
        if (d.solvedDate) {
          recentlySolved.push({ ...q, date: d.solvedDate });
        }
      }

      const revCount = d.revisionCount || 0;
      if (revCount === 0) neverRevised++;
      if (revCount > 5) highlyRevised++;
      
      if (d.revisionHistory && d.revisionHistory.length > 0) {
        const lastRev = d.revisionHistory[d.revisionHistory.length - 1];
        if (lastRev.startsWith(today)) {
          revisedToday++;
        }
      }

      if (revCount > 0) {
        sortedByRevision.push({ ...q, revCount });
      }
    });

    sortedByRevision.sort((a, b) => b.revCount - a.revCount);
    recentlySolved.sort((a, b) => new Date(b.date) - new Date(a.date));

    return {
      total,
      solved,
      unsolved: total - solved,
      percentage: total > 0 ? Math.round((solved / total) * 100) : 0,
      revisedToday,
      neverRevised,
      highlyRevised,
      topRevised: sortedByRevision.slice(0, 5),
      recentSolved: recentlySolved.slice(0, 5)
    };
  }, [trackingData]);

  return (
    <div className="main-content">
      <h2 style={{ marginBottom: '24px' }}>Analytics Dashboard</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <div className="stat-card">
          <div className="stat-label">Completion</div>
          <div className="stat-value" style={{ color: 'var(--accent-success)' }}>{stats.percentage}%</div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{stats.solved} / {stats.total} Solved</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unsolved Questions</div>
          <div className="stat-value" style={{ color: 'var(--accent-warning)' }}>{stats.unsolved}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Revised Today</div>
          <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{stats.revisedToday}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Never Revised</div>
          <div className="stat-value" style={{ color: 'var(--accent-danger)' }}>{stats.neverRevised}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--accent-primary)' }}>Most Revised Questions</h3>
          {stats.topRevised.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)' }}>No revisions yet.</div>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.topRevised.map(q => (
                <li key={q.id} className="flex-between" style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{q.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>ID: {q.id}</div>
                  </div>
                  <div className="tag-badge" style={{ background: 'var(--bg-tertiary)' }}>{q.revCount} times</div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--accent-success)' }}>Recently Solved</h3>
          {stats.recentSolved.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)' }}>No solved questions yet.</div>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.recentSolved.map(q => (
                <li key={q.id} className="flex-between" style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{q.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>ID: {q.id}</div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{q.date}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
