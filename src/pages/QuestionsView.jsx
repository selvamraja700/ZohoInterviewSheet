import React, { useState, useMemo } from 'react';
import { useTracking } from '../context/TrackingContext';
import { questions } from '../data/questions';
import { QuestionCard } from '../components/QuestionCard';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { Search } from 'lucide-react';

export function QuestionsView({ filterType, onQuestionClick, platform, setPlatform }) {
  const { trackingData, markSolved } = useTracking();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("id_asc");
  const [unsolveConfirmId, setUnsolveConfirmId] = useState(null);

  const filteredAndSorted = useMemo(() => {
    let qs = [...questions];

    // Filter by Type
    if (filterType === 'unsolved') {
      qs = qs.filter(q => !trackingData[q.id]?.solved);
    } else if (filterType === 'solved' || filterType === 'completed') {
      qs = qs.filter(q => trackingData[q.id]?.solved);
    } else if (filterType === 'bookmarks') {
      qs = qs.filter(q => trackingData[q.id]?.bookmarked);
    }

    // Filter by Platform (LeetCode / GeeksforGeeks / Custom)
    if (platform !== 'all') {
      qs = qs.filter(q => {
        const platforms = q.plat?.map(p => p.n.toLowerCase()) || [];
        if (platform === 'custom') return platforms.length === 0;
        return platforms.includes(platform);
      });
    }

    // Helper for regular sort fallback
    const compareQuestions = (a, b) => {
      const da = trackingData[a.id] || {};
      const db = trackingData[b.id] || {};

      switch (sort) {
        case "newest": return new Date(db.updatedAt || 0) - new Date(da.updatedAt || 0);
        case "oldest": return new Date(da.updatedAt || 0) - new Date(db.updatedAt || 0);
        case "most_revised": return (db.revisionCount || 0) - (da.revisionCount || 0);
        case "least_revised": return (da.revisionCount || 0) - (db.revisionCount || 0);
        case "solved_first": return (db.solved ? 1 : 0) - (da.solved ? 1 : 0);
        case "unsolved_first": return (da.solved ? 1 : 0) - (db.solved ? 1 : 0);
        case "alphabetical": return a.name.localeCompare(b.name);
        case "id_asc": default: return a.id - b.id;
      }
    };

    // Filter and rank by Search relevance
    const query = search.trim().toLowerCase();
    if (query) {
      const tokens = query.split(/\s+/).filter(t => t);

      // Filter candidates
      qs = qs.filter(q => {
        const d = trackingData[q.id] || {};
        return (
          q.name.toLowerCase().includes(query) ||
          String(q.id).toLowerCase().includes(query) ||
          q.topic?.toLowerCase().includes(query) ||
          q.stmt?.toLowerCase().includes(query) ||
          d.notes?.toLowerCase().includes(query) ||
          q.plat?.some(p => p.n.toLowerCase().includes(query)) ||
          tokens.some(token =>
            q.name.toLowerCase().includes(token) ||
            String(q.id).toLowerCase().includes(token) ||
            q.topic?.toLowerCase().includes(token)
          )
        );
      });

      // Rank candidates using senior-level scoring algorithm
      const scoredQs = qs.map(q => {
        const d = trackingData[q.id] || {};
        let score = 0;

        const nameLower = q.name.toLowerCase();
        const idStr = String(q.id).toLowerCase();
        const topicLower = q.topic?.toLowerCase() || '';
        const stmtLower = q.stmt?.toLowerCase() || '';
        const notesLower = d.notes?.toLowerCase() || '';

        // Exact ID matches gets top priority
        if (idStr === query) score += 1000;
        else if (idStr.startsWith(query)) score += 500;
        else if (idStr.includes(query)) score += 100;

        // Name matches
        if (nameLower === query) score += 800;
        else if (nameLower.startsWith(query)) score += 400;
        else if (nameLower.includes(query)) score += 200;

        // Topic matches
        if (topicLower === query) score += 300;
        else if (topicLower.includes(query)) score += 100;

        // Statement / notes matches
        if (stmtLower.includes(query)) score += 50;
        if (notesLower.includes(query)) score += 40;

        // Multi-word token support
        if (tokens.length > 1) {
          tokens.forEach(token => {
            if (idStr === token) score += 100;
            if (nameLower.includes(token)) score += 50;
            if (topicLower.includes(token)) score += 25;
            if (stmtLower.includes(token)) score += 10;
          });
        }

        return { q, score };
      });

      // Sort by score descending first, and fall back to select sort on ties
      scoredQs.sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return compareQuestions(a.q, b.q);
      });

      return scoredQs.map(item => item.q);
    }

    // No search active, run basic sort
    qs.sort(compareQuestions);
    return qs;
  }, [filterType, search, sort, platform, trackingData]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div className="controls-fixed-wrapper" style={{ borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
        <div className="controls-header" style={{ borderRadius: '10px' }}>
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, ID, topic, tags, notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          style={{ padding: '10px', borderRadius: '8px', background: '#fbbf24', color: '#0f172a', border: '1px solid var(--border-color)', outline: 'none', marginLeft: '12px', fontWeight: '500' }}
        >
          <option value="id_asc">Question ID</option>
          <option value="alphabetical">Alphabetical</option>
          <option value="newest">Newest Interaction</option>
          <option value="oldest">Oldest Interaction</option>
          <option value="most_revised">Most Revised</option>
          <option value="least_revised">Least Revised</option>
          <option value="solved_first">Solved First</option>
          <option value="unsolved_first">Unsolved First</option>
        </select>
        </div>
      </div>

      <div className="main-content" style={{ paddingTop: '24px' }}>
        <div className="questions-grid">
        {filteredAndSorted.map(q => (
          <QuestionCard
            key={q.id}
            question={q}
            onClick={onQuestionClick}
            onRequestUnsolve={setUnsolveConfirmId}
          />
        ))}
        {filteredAndSorted.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No questions found matching your criteria.
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={!!unsolveConfirmId}
        message="Are you sure you want to mark this question as unsolved? This will remove the solved date."
        onConfirm={() => {
          markSolved(unsolveConfirmId, false);
          setUnsolveConfirmId(null);
        }}
        onCancel={() => setUnsolveConfirmId(null)}
      />
    </div>
    </div>
  );
}
