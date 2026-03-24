/**
 * Utility functions to manage JWT tokens.
 * It uses chrome.storage for the Chrome extension environment,
 * and falls back to localStorage/sessionStorage for standard web development.
 */

export const setToken = async (token: string, remember: boolean = true): Promise<void> => {
  if (typeof chrome !== "undefined" && chrome.storage) {
    if (remember && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ jwt: token }, () => resolve());
      });
    } else if (!remember && chrome.storage.session) {
      return new Promise((resolve) => {
        chrome.storage.session.set({ jwt: token }, () => resolve());
      });
    } else if (chrome.storage.local) {
      // Fallback if session storage isn't available in older extension manifests
      return new Promise((resolve) => {
        chrome.storage.local.set({ jwt: token }, () => resolve());
      });
    }
  } else {
    // Fallback for local web development outside of extension context
    if (remember) {
      localStorage.setItem("jwt", token);
    } else {
      sessionStorage.setItem("jwt", token);
    }
    return Promise.resolve();
  }
};

export const getToken = async (): Promise<string | null> => {
  if (typeof chrome !== "undefined" && chrome.storage) {
    return new Promise((resolve) => {
      // Check session storage first
      if (chrome.storage.session) {
        chrome.storage.session.get(["jwt"], (sessionResult) => {
          if (sessionResult.jwt) {
            resolve(sessionResult.jwt);
          } else if (chrome.storage.local) {
            // Fallback to local storage
            chrome.storage.local.get(["jwt"], (localResult) => {
              resolve(localResult.jwt || null);
            });
          } else {
            resolve(null);
          }
        });
      } else if (chrome.storage.local) {
        chrome.storage.local.get(["jwt"], (localResult) => {
          resolve(localResult.jwt || null);
        });
      } else {
        resolve(null);
      }
    });
  } else {
    return Promise.resolve(sessionStorage.getItem("jwt") || localStorage.getItem("jwt"));
  }
};

export const removeToken = async (): Promise<void> => {
  if (typeof chrome !== "undefined" && chrome.storage) {
    return new Promise((resolve) => {
      if (chrome.storage.session) chrome.storage.session.remove(["jwt"]);
      if (chrome.storage.local) chrome.storage.local.remove(["jwt"]);
      resolve();
    });
  } else {
    sessionStorage.removeItem("jwt");
    localStorage.removeItem("jwt");
    return Promise.resolve();
  }
};
