const STORAGE_KEY = 'zoho_lms_v1';

// Format for a single question's tracking data:
// {
//   solved: false,
//   solvedDate: null,
//   revisionCount: 0,
//   revisionHistory: [],
//   notes: "",
//   bookmarked: false,
//   lastViewed: null,
//   createdAt: "",
//   updatedAt: ""
// }

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
    
    // Try to migrate from v2
    const oldRaw = localStorage.getItem('zoho_v2');
    if (oldRaw) {
      const old = JSON.parse(oldRaw);
      const migrated = migrateFromV2(old);
      saveData(migrated);
      return migrated;
    }
  } catch (e) {
    console.error("Failed to load tracking data:", e);
  }
  return {};
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save tracking data:", e);
  }
}

export function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('zoho_v2'); // clear old data too
}

function migrateFromV2(oldData) {
  const migrated = {};
  const { solved = {}, revisions = {}, notes = {}, solvedDates = {} } = oldData;
  
  // Collect all unique IDs
  const allIds = new Set([
    ...Object.keys(solved),
    ...Object.keys(revisions),
    ...Object.keys(notes)
  ]);
  
  const now = new Date().toISOString();
  
  allIds.forEach(id => {
    migrated[id] = {
      solved: !!solved[id],
      solvedDate: solvedDates[id] || (solved[id] ? now.split('T')[0] : null),
      revisionCount: revisions[id]?.count || 0,
      revisionHistory: revisions[id]?.history || [],
      notes: notes[id] || "",
      bookmarked: false,
      lastViewed: null,
      createdAt: now,
      updatedAt: now
    };
  });
  
  return migrated;
}
