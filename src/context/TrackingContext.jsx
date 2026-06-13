import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loadData, saveData, resetData as resetStorageData } from '../utils/storage';

const TrackingContext = createContext(null);

export function TrackingProvider({ children }) {
  const [data, setData] = useState(() => loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  // Generic update function to deeply modify a question's progress
  const updateQuestion = useCallback((id, updater) => {
    setData(prev => {
      const now = new Date().toISOString();
      const next = { ...prev };
      
      const defaultState = {
        solved: false,
        solvedDate: null,
        revisionCount: 0,
        revisionHistory: [],
        notes: "",
        bookmarked: false,
        lastViewed: null,
        createdAt: now,
        updatedAt: now
      };

      const qData = { ...(next[id] || defaultState) };
      updater(qData);
      
      qData.updatedAt = now;
      next[id] = qData;
      return next;
    });
  }, []);

  const markSolved = useCallback((id, isSolved) => {
    updateQuestion(id, q => {
      q.solved = isSolved;
      q.solvedDate = isSolved ? new Date().toISOString().split('T')[0] : null;
    });
  }, [updateQuestion]);

  const addRevision = useCallback((id) => {
    updateQuestion(id, q => {
      const now = new Date().toISOString();
      q.revisionCount = (q.revisionCount || 0) + 1;
      q.revisionHistory = [...(q.revisionHistory || []), now].slice(-5);
    });
  }, [updateQuestion]);

  const removeRevision = useCallback((id) => {
    updateQuestion(id, q => {
      if (q.revisionCount > 0) {
        q.revisionCount -= 1;
        q.revisionHistory = [...(q.revisionHistory || [])];
        q.revisionHistory.pop();
      }
    });
  }, [updateQuestion]);

  const saveNotes = useCallback((id, notes) => {
    updateQuestion(id, q => {
      q.notes = notes;
    });
  }, [updateQuestion]);

  const deleteNotes = useCallback((id) => {
    updateQuestion(id, q => {
      q.notes = "";
    });
  }, [updateQuestion]);

  const toggleBookmark = useCallback((id) => {
    updateQuestion(id, q => {
      q.bookmarked = !q.bookmarked;
    });
  }, [updateQuestion]);

  const markViewed = useCallback((id) => {
    updateQuestion(id, q => {
      q.lastViewed = new Date().toISOString();
    });
  }, [updateQuestion]);

  const resetProgress = useCallback(() => {
    resetStorageData();
    setData({});
  }, []);

  const value = {
    trackingData: data,
    markSolved,
    addRevision,
    removeRevision,
    saveNotes,
    deleteNotes,
    toggleBookmark,
    markViewed,
    resetProgress
  };

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  );
}

export function useTracking() {
  const context = useContext(TrackingContext);
  if (!context) {
    throw new Error("useTracking must be used within a TrackingProvider");
  }
  return context;
}
