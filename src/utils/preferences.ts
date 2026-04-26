/**
 * Utility functions to manage user preferences.
 * Prioritizes chrome.storage.local so the extension can access preferences.
 * Falls back to localStorage for development purposes only.
 */

export interface ClausePreference {
  id: string;
  label: string;
  checked: boolean;
  order: number;
}

export const savePreferences = async (preferences: ClausePreference[]): Promise<void> => {
  const data = { clausePreferences: preferences };
  
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.set(data, () => resolve());
    });
  } else {
    // Development fallback - localStorage
    localStorage.setItem("clausePreferences", JSON.stringify(preferences));
    return Promise.resolve();
  }
};

// Migration map for old IDs to new IDs
const ID_MIGRATION_MAP: Record<string, string> = {
  'c1': 'personal_data',
  'c2': 'third_party',
  'c3': 'abusive',
  'c4': 'retention',
  'c5': 'recourse',
};

// Migrate old clause IDs to new ones
const migratePreferences = (preferences: ClausePreference[]): ClausePreference[] => {
  return preferences.map(pref => {
    if (ID_MIGRATION_MAP[pref.id]) {
      console.log(`Migrating preference ID from "${pref.id}" to "${ID_MIGRATION_MAP[pref.id]}"`);
      return {
        ...pref,
        id: ID_MIGRATION_MAP[pref.id],
      };
    }
    return pref;
  });
};

export const getPreferences = async (): Promise<ClausePreference[] | null> => {
  let preferences: ClausePreference[] | null = null;

  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    preferences = await new Promise((resolve) => {
      chrome.storage.local.get(["clausePreferences"], (result) => {
        const raw = result.clausePreferences;
        resolve(Array.isArray(raw) ? (raw as ClausePreference[]) : null);
      });
    });
  } else {
    // Development fallback - localStorage
    const stored = localStorage.getItem("clausePreferences");
    preferences = stored ? JSON.parse(stored) : null;
  }

  // Migrate old IDs to new ones if needed
  if (preferences) {
    const migratedPreferences = migratePreferences(preferences);
    
    // If any IDs were migrated, save the updated preferences
    if (JSON.stringify(preferences) !== JSON.stringify(migratedPreferences)) {
      console.log('Preferences migrated, saving updated version');
      await savePreferences(migratedPreferences);
      return migratedPreferences;
    }
  }

  return preferences;
};
