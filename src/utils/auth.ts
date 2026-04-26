/**
 * Utility functions to manage JWT tokens.
 * Prioritizes chrome.storage.local so the extension can access the token.
 * Falls back to localStorage for development purposes only.
 */

export const setToken = async (token: string, remember: boolean = true): Promise<void> => {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ jwt: token }, () => resolve());
    });
  } else {
    // Development fallback - localStorage
    console.warn("⚠️ chrome.storage.local is not available. Using localStorage fallback for development.");
    console.warn("⚠️ In production, the extension won't be able to access this token.");
    localStorage.setItem("jwt", token);
    return Promise.resolve();
  }
};

export const getToken = async (): Promise<string | null> => {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.get(["jwt"], (result) => {
        const token = result.jwt;
        resolve(typeof token === "string" ? token : null);
      });
    });
  } else {
    // Development fallback - localStorage
    return Promise.resolve(localStorage.getItem("jwt"));
  }
};

export const removeToken = async (): Promise<void> => {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.remove(["jwt"], () => resolve());
    });
  } else {
    // Development fallback - localStorage
    localStorage.removeItem("jwt");
    return Promise.resolve();
  }
};
