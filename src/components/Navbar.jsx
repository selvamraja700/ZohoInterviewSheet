import React, { useState, useMemo } from 'react';
import { useTracking } from '../context/TrackingContext';
import { useToast } from '../context/ToastContext';
import { ConfirmationModal } from './ConfirmationModal';
import { Home, CheckCircle, BookOpen, Bookmark, BarChart2, RefreshCw, Target } from 'lucide-react';
import { questions } from '../data/questions';

export function Navbar({ currentPage, setPage, selectedPlatform, setSelectedPlatform }) {
  const { trackingData, resetProgress } = useTracking();
  const { addToast } = useToast();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const tabs = [
    { id: 'unsolved', label: 'Unsolved', icon: <Home size={16} /> },
    { id: 'all', label: 'All Questions', icon: <BookOpen size={16} /> },
    { id: 'completed', label: 'Completed', icon: <CheckCircle size={16} /> },
    { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark size={16} /> },
    { id: 'revision', label: 'Revision Dash', icon: <RefreshCw size={16} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={16} /> }
  ];

  const platformTabs = [
    { id: 'all', label: 'All Platforms' },
    { id: 'leetcode', label: 'LeetCode' },
    { id: 'geeksforgeeks', label: 'GeeksforGeeks' },
    { id: 'custom', label: 'Custom' }
  ];

  const { solvedCount, totalCount, percentage } = useMemo(() => {
    const filteredQuestions = selectedPlatform === 'all'
      ? questions
      : questions.filter(q => {
          const platforms = q.plat?.map(p => p.n.toLowerCase()) || [];
          if (selectedPlatform === 'custom') return platforms.length === 0;
          return platforms.includes(selectedPlatform);
        });

    const total = filteredQuestions.length;
    let solved = 0;
    filteredQuestions.forEach(q => {
      if (trackingData[q.id]?.solved) solved++;
    });

    return {
      solvedCount: solved,
      totalCount: total,
      percentage: total === 0 ? 0 : Math.round((solved / total) * 100)
    };
  }, [trackingData, selectedPlatform]);

  const handleReset = () => {
    resetProgress();
    addToast('All progress has been reset', 'warning');
    setShowResetConfirm(false);
  };

  return (
    <>
      <nav className="navbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '16px', padding: '16px 32px' }}>
        {/* Top Row: Logo, Title, and Solved Stats & Reset */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="logo" style={{ background: '#8b5cf6', color: '#ffffff', fontWeight: '800' }}>Z</div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff' }}>Zoho LMS Tracker</div>
              <div style={{ fontSize: '11px', color: '#a1a1aa' }}>Interview Preparation</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Solved Progress Bar */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '10px 20px', 
              background: '#18181b', 
              borderRadius: '24px',
              border: '1px solid #27272a',
              fontSize: '15px',
              fontWeight: 800,
              color: '#ffffff'
            }}>
              <Target size={18} color="#8b5cf6" />
              <span>Solved: <span style={{ color: '#8b5cf6' }}>{solvedCount}</span> / {totalCount}</span>
              <div style={{ width: '100px', height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden', marginLeft: '6px' }}>
                <div style={{ width: `${percentage}%`, height: '100%', background: '#8b5cf6' }} />
              </div>
              <span style={{ fontSize: '12px', color: '#a1a1aa', marginLeft: '6px' }}>{percentage}%</span>
            </div>

            <button 
              className="btn btn-outline" 
              style={{ background: '#18181b', color: '#ffffff', borderColor: '#27272a', padding: '10px 20px', fontWeight: '800', fontSize: '15px', borderRadius: '8px' }}
              onClick={() => setShowResetConfirm(true)}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Bottom Row: Main Tabs (left) and Platform Tabs (right) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #27272a', paddingTop: '12px', flexWrap: 'wrap', gap: '16px' }}>
          {/* Main Page Navigation */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
            {tabs.map(tab => (
              <button 
                key={tab.id}
                className={`nav-tab ${currentPage === tab.id ? 'active' : ''}`}
                onClick={() => setPage(tab.id)}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', padding: '12px 20px', fontSize: '15px', borderRadius: '8px' }}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Platform Filter Sections */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', color: '#a1a1aa', fontWeight: 'bold', textTransform: 'uppercase', marginRight: '4px' }}>Platform:</span>
            {platformTabs.map(pTab => {
              const isActive = selectedPlatform === pTab.id;

              return (
                <button
                  key={pTab.id}
                  onClick={() => setSelectedPlatform(pTab.id)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    background: isActive ? '#3f3f46' : '#27272a',
                    color: '#ffffff',
                    border: `2px solid ${isActive ? '#8b5cf6' : 'transparent'}`
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = '#323235';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = '#27272a';
                    }
                  }}
                >
                  {pTab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <ConfirmationModal 
        isOpen={showResetConfirm}
        message="This will permanently remove all tracking data including solved statuses, notes, and revisions. This action cannot be undone."
        onConfirm={handleReset}
        onCancel={() => setShowResetConfirm(false)}
      />
    </>
  );
}
