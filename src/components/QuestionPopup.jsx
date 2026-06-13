import React, { useState, useEffect } from 'react';
import { useTracking } from '../context/TrackingContext';
import { useToast } from '../context/ToastContext';
import { X, Plus, Minus, ExternalLink, Calendar, BookOpen, Clock } from 'lucide-react';

export function QuestionPopup({ question, onClose }) {
  const { trackingData, addRevision, removeRevision, saveNotes, deleteNotes } = useTracking();
  const { addToast } = useToast();
  const [noteDraft, setNoteDraft] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [showConfirm, setShowConfirm] = useState(null); // 'revision' | 'note'

  const progress = trackingData[question.id] || {};

  useEffect(() => {
    setNoteDraft(progress.notes || "");
  }, [progress.notes]);

  const handleSaveNote = () => {
    saveNotes(question.id, noteDraft);
    setIsEditingNote(false);
    addToast(`Saved notes for ${question.id}`, 'success');
  };

  const handleRemoveRevision = () => {
    removeRevision(question.id);
    setShowConfirm(null);
    addToast(`Removed a revision from ${question.id}`, 'info');
  };

  const handleDeleteNote = () => {
    deleteNotes(question.id);
    setNoteDraft("");
    setIsEditingNote(false);
    setShowConfirm(null);
    addToast(`Deleted notes for ${question.id}`, 'warning');
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-content" style={{ display: 'flex', flexDirection: 'column', border: '2px solid #27272a' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #27272a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'var(--bg-primary)', zIndex: 10 }}>
          <h2 style={{ fontSize: '20px', color: '#ffffff' }}>{question.id}. {question.name}</h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer' }}><X /></button>
        </div>
        
        <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
          {/* Tracking Stats */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <div style={{ background: '#18181b', border: '1px solid #27272a', padding: '12px 16px', borderRadius: '8px', flex: 1, minWidth: '150px' }}>
              <div style={{ color: '#a1a1aa', fontSize: '12px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={14}/> Status</div>
              <div style={{ fontWeight: 600, color: progress.solved ? 'var(--accent-success)' : 'var(--accent-warning)' }}>
                {progress.solved ? `Solved on ${progress.solvedDate}` : 'Unsolved'}
              </div>
            </div>
            <div style={{ background: '#18181b', border: '1px solid #27272a', padding: '12px 16px', borderRadius: '8px', flex: 1, minWidth: '150px' }}>
              <div style={{ color: '#a1a1aa', fontSize: '12px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={14}/> Revisions: {progress.revisionCount || 0}</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-primary" style={{ padding: '4px 8px' }} onClick={() => addRevision(question.id)}><Plus size={14} /> Add</button>
                <button className="btn btn-outline" style={{ padding: '4px 8px', background: '#27272a', color: '#ffffff', borderColor: '#3f3f46' }} onClick={() => setShowConfirm('revision')} disabled={!progress.revisionCount}><Minus size={14} /> Remove</button>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ color: '#e2e8f0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>Problem Statement</h4>
            <div style={{ background: '#18181b', border: '1px solid #27272a', padding: '16px', borderRadius: '8px', color: '#ffffff', lineHeight: 1.6 }}>
              {question.stmt}
            </div>
          </div>

          {question.ret && (
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ color: '#e2e8f0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>Return / Output</h4>
              <div style={{ background: '#18181b', border: '1px solid #27272a', padding: '16px', borderRadius: '8px', color: '#ffffff', lineHeight: 1.6 }}>
                {question.ret}
              </div>
            </div>
          )}

          {question.tc && question.tc.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ color: '#e2e8f0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>Test Cases</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {question.tc.map((tc, idx) => (
                  <div key={idx} style={{ background: '#18181b', border: '1px solid #27272a', padding: '12px', borderRadius: '8px', fontFamily: 'monospace', fontSize: '13px' }}>
                    <div style={{ color: '#38bdf8', marginBottom: '4px' }}>Input: {tc.i}</div>
                    <div style={{ color: '#4ade80' }}>Output: {tc.o}</div>
                    {tc.x && <div style={{ color: '#94a3b8', marginTop: '8px', fontSize: '12px' }}>// {tc.x}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ color: '#e2e8f0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>Platform Links</h4>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {question.plat && question.plat.length > 0 ? question.plat.map(p => (
                <a key={p.n} href={p.u} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ fontSize: '12px', background: '#18181b', color: '#ffffff', borderColor: '#27272a' }}>
                  Solve on {p.n} <ExternalLink size={14} />
                </a>
              )) : <span style={{ color: '#a1a1aa' }}>Custom Question</span>}
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ color: '#e2e8f0', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>Notes</h4>
            {isEditingNote ? (
              <div>
                <textarea 
                  value={noteDraft} 
                  onChange={(e) => setNoteDraft(e.target.value)} 
                  style={{ width: '100%', minHeight: '100px', background: '#18181b', border: '1px solid #27272a', color: '#ffffff', padding: '12px', borderRadius: '8px', fontFamily: 'inherit', resize: 'vertical' }}
                  placeholder="Type your notes here..."
                  autoFocus
                />
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button className="btn btn-primary" onClick={handleSaveNote}>Save Notes</button>
                  <button className="btn btn-outline" style={{ background: '#18181b', color: '#ffffff', borderColor: '#27272a' }} onClick={() => { setIsEditingNote(false); setNoteDraft(progress.notes || ""); }}>Cancel</button>
                  {progress.notes && <button className="btn btn-danger" onClick={() => setShowConfirm('note')} style={{ marginLeft: 'auto' }}>Delete</button>}
                </div>
              </div>
            ) : (
              <div>
                {progress.notes ? (
                  <div style={{ background: '#18181b', border: '1px solid #27272a', padding: '16px', borderRadius: '8px', whiteSpace: 'pre-wrap', color: '#ffffff' }}>
                    {progress.notes}
                  </div>
                ) : (
                  <div style={{ color: '#a1a1aa', fontStyle: 'italic', marginBottom: '12px' }}>No notes yet.</div>
                )}
                <button className="btn btn-outline" style={{ marginTop: '12px', background: '#18181b', color: '#ffffff', borderColor: '#27272a' }} onClick={() => setIsEditingNote(true)}>
                  {progress.notes ? 'Edit Notes' : 'Add Notes'}
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay" style={{ zIndex: 300, background: 'rgba(0,0,0,0.8)' }}>
          <div className="modal-content" style={{ maxWidth: '400px', padding: '24px', background: '#000000', color: '#ffffff', border: '2px solid #27272a' }}>
            <h3 style={{ marginBottom: '12px', color: '#ffffff' }}>Confirmation Required</h3>
            <p style={{ color: '#a1a1aa', marginBottom: '24px' }}>
              {showConfirm === 'revision' ? "Are you sure you want to remove the latest revision record?" : "Are you sure you want to permanently delete your notes?"}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" style={{ background: '#18181b', color: '#ffffff', borderColor: '#27272a' }} onClick={() => setShowConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={showConfirm === 'revision' ? handleRemoveRevision : handleDeleteNote}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
