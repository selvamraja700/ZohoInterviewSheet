import React from 'react';
import { useTracking } from '../context/TrackingContext';
import { useToast } from '../context/ToastContext';
import { Bookmark, BookmarkCheck, Check, PenSquare, RefreshCw } from 'lucide-react';

export function QuestionCard({ question, onClick, onRequestUnsolve }) {
  const { trackingData, markSolved, toggleBookmark } = useTracking();
  const { addToast } = useToast();
  const progress = trackingData[question.id] || {};
  const isSolved = progress.solved;
  const isBookmarked = progress.bookmarked;

  const handleSolvedClick = (e) => {
    e.stopPropagation();
    if (isSolved) {
      onRequestUnsolve(question.id);
      addToast(`Marked question ${question.id} as unsolved`, 'info');
    } else {
      markSolved(question.id, true);
      addToast(`Solved question ${question.id}`, 'success');
    }
  };

  const handleBookmarkClick = (e) => {
    e.stopPropagation();
    toggleBookmark(question.id);
    addToast(`${isBookmarked ? 'Removed' : 'Added'} bookmark for ${question.id}`, 'info');
  };

  return (
    <div className={`question-card ${isSolved ? 'is-solved-card' : ''}`} onClick={() => onClick(question)}>
      <div className="flex-between">
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '1px' }}>ID: {question.id}</span>
        <button 
          onClick={handleBookmarkClick}
          style={{ 
            background: 'transparent', 
            border: 'none', 
            color: isBookmarked ? 'var(--accent-warning)' : 'var(--text-secondary)',
            transition: 'all 0.3s',
            transform: isBookmarked ? 'scale(1.1)' : 'scale(1)'
          }}
        >
          {isBookmarked ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
        </button>
      </div>
      
      <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
        {question.name}
      </h3>
      
      <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
        {question.topic}
      </div>

      <div className="flex-between" style={{ marginTop: 'auto', paddingTop: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="tag-badge">
            <RefreshCw size={12} /> {progress.revisionCount || 0}
          </span>
          {progress.notes && (
            <div className="note-badge-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
              <span className="note-badge" style={{ cursor: 'help' }}>
                <PenSquare size={12} /> Notes
              </span>
              <div className="note-tooltip">
                <div style={{ fontWeight: 'bold', marginBottom: '4px', borderBottom: '1px solid rgba(255, 255, 255, 0.2)', paddingBottom: '4px', fontSize: '11px', color: '#fbbf24' }}>Notes Summary</div>
                <div style={{ fontSize: '12px', whiteSpace: 'pre-wrap', lineHeight: '1.4', color: '#ffffff' }}>{progress.notes}</div>
              </div>
            </div>
          )}
        </div>

        <div 
          className={`solved-checkbox-container ${isSolved ? 'is-solved' : ''}`}
          onClick={handleSolvedClick}
        >
          <div className="custom-checkbox">
            <Check size={16} className="checkbox-icon" strokeWidth={3} />
          </div>
          <span className="solved-text">{isSolved ? 'Solved' : 'Mark Done'}</span>
        </div>
      </div>
    </div>
  );
}
