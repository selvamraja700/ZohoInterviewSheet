import React, { useMemo } from 'react';
import { useTracking } from '../context/TrackingContext';
import { questions } from '../data/questions';
import { QuestionCard } from '../components/QuestionCard';

export function RevisionDash({ onQuestionClick, platform }) {
  const { trackingData } = useTracking();

  const revisionList = useMemo(() => {
    // Only consider solved questions for revision
    let solved = questions.filter(q => trackingData[q.id]?.solved);
    
    if (platform && platform !== 'all') {
      solved = solved.filter(q => {
        const platforms = q.plat?.map(p => p.n.toLowerCase()) || [];
        if (platform === 'custom') return platforms.length === 0;
        return platforms.includes(platform);
      });
    }
    
    // Sort by oldest revision first, or never revised
    solved.sort((a, b) => {
      const da = trackingData[a.id] || {};
      const db = trackingData[b.id] || {};
      
      const revA = da.revisionHistory && da.revisionHistory.length > 0 ? new Date(da.revisionHistory[da.revisionHistory.length - 1]).getTime() : 0;
      const revB = db.revisionHistory && db.revisionHistory.length > 0 ? new Date(db.revisionHistory[db.revisionHistory.length - 1]).getTime() : 0;
      
      return revA - revB;
    });

    return solved;
  }, [trackingData, platform]);

  return (
    <div className="main-content">
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '8px' }}>Revision Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Questions that have been solved but might need a brush-up. Sorted by least recently revised.</p>
      </div>

      <div className="questions-grid">
        {revisionList.map(q => (
          <QuestionCard 
            key={q.id} 
            question={q} 
            onClick={onQuestionClick} 
            onRequestUnsolve={() => {}} // Handle safely or hide in revision dash
          />
        ))}
        {revisionList.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No solved questions to revise yet.
          </div>
        )}
      </div>
    </div>
  );
}
