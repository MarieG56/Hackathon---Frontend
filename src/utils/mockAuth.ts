/**
 * Mock authentication utilities for testing purposes ONLY.
 * This will be completely replaced when the real backend API is ready.
 * 
 * WARNING: This does NOT provide real security! It's only for development/testing.
 */

interface MockUser {
  email: string;
  password: string; // In a real app, this would NEVER be stored in plain text
}

const MOCK_USERS_KEY = "mockUsers";

// Get all mock users from storage
const getMockUsers = async (): Promise<MockUser[]> => {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.get([MOCK_USERS_KEY], (result) => {
        const raw = result[MOCK_USERS_KEY];
        resolve(Array.isArray(raw) ? (raw as MockUser[]) : []);
      });
    });
  } else {
    // Development fallback - localStorage
    const stored = localStorage.getItem(MOCK_USERS_KEY);
    return Promise.resolve(stored ? JSON.parse(stored) : []);
  }
};

// Save mock users to storage
const saveMockUsers = async (users: MockUser[]): Promise<void> => {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [MOCK_USERS_KEY]: users }, () => resolve());
    });
  } else {
    // Development fallback - localStorage
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
    return Promise.resolve();
  }
};

/**
 * Mock Register Function
 * Stores user credentials in browser storage (NOT secure, only for testing)
 */
export const mockRegister = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
  const users = await getMockUsers();
  
  // Check if user already exists
  const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return { success: false, message: "Un compte avec cet email existe déjà." };
  }
  
  // Add new user
  users.push({ email, password });
  await saveMockUsers(users);
  
  return { success: true };
};

/**
 * Mock Login Function
 * Validates credentials against stored mock users
 */
export const mockLogin = async (email: string, password: string): Promise<{ success: boolean; message?: string; token?: string }> => {
  const users = await getMockUsers();
  
  // Find user
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) {
    return { success: false, message: "Aucun compte trouvé avec cet email." };
  }
  
  if (user.password !== password) {
    return { success: false, message: "Mot de passe incorrect." };
  }
  
  // Generate a mock JWT token
  const mockToken = `mock.jwt.${btoa(email)}.${Date.now()}`;
  
  return { success: true, token: mockToken };
};

/**
 * Mock Update Email Function
 */
export const mockUpdateEmail = async (oldEmail: string, newEmail: string, currentPassword: string): Promise<{ success: boolean; message?: string }> => {
  const users = await getMockUsers();
  const userIndex = users.findIndex(u => u.email.toLowerCase() === oldEmail.toLowerCase());
  
  if (userIndex === -1) {
    return { success: false, message: "Utilisateur non trouvé." };
  }
  
  if (users[userIndex].password !== currentPassword) {
    return { success: false, message: "Mot de passe incorrect." };
  }
  
  // Check if new email already exists
  const emailExists = users.some((u, i) => i !== userIndex && u.email.toLowerCase() === newEmail.toLowerCase());
  if (emailExists) {
    return { success: false, message: "Cet email est déjà utilisé." };
  }
  
  users[userIndex].email = newEmail;
  await saveMockUsers(users);
  
  return { success: true };
};

/**
 * Mock Update Password Function
 */
export const mockUpdatePassword = async (email: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> => {
  const users = await getMockUsers();
  const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (userIndex === -1) {
    return { success: false, message: "Utilisateur non trouvé." };
  }
  
  if (users[userIndex].password !== currentPassword) {
    return { success: false, message: "Mot de passe actuel incorrect." };
  }
  
  users[userIndex].password = newPassword;
  await saveMockUsers(users);
  
  return { success: true };
};
