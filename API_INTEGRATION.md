# API Integration Guide

This document outlines all the API endpoints needed to replace mock data with real backend integration.

## Scoring System

**Calculation:** 100 + sum(score_impact of all clauses)  
**Minimum:** 0  
**Maximum:** 100

**Rating:**
- `red` if score < 50 (concerning ToS)
- `orange` if 50 ≤ score < 75 (acceptable ToS with reservations)
- `green` if score ≥ 75 (satisfactory ToS)

## Authentication Endpoints

### 1. Register User
- **File**: `src/components/AuthForm.tsx` (line ~70)
- **Current**: `mockRegister()` in `src/utils/mockAuth.ts`
- **Replace with**: `POST /api/auth/register`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "hashedPassword"
  }
  ```
- **Response**:
  ```json
  {
    "token": "jwt-token-here",
    "user": {
      "id": "user-id",
      "email": "user@example.com"
    }
  }
  ```

### 2. Login User
- **File**: `src/components/AuthForm.tsx` (line ~55)
- **Current**: `mockLogin()` in `src/utils/mockAuth.ts`
- **Replace with**: `POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "hashedPassword"
  }
  ```
- **Response**:
  ```json
  {
    "token": "jwt-token-here",
    "user": {
      "id": "user-id",
      "email": "user@example.com"
    }
  }
  ```

### 3. Update Email
- **File**: `src/components/Settings.tsx` (line ~90)
- **Current**: `mockUpdateEmail()` in `src/utils/mockAuth.ts`
- **Replace with**: `PUT /api/user/email`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  ```json
  {
    "currentPassword": "password",
    "newEmail": "newemail@example.com"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Email updated successfully"
  }
  ```

### 4. Update Password
- **File**: `src/components/Settings.tsx` (line ~115)
- **Current**: `mockUpdatePassword()` in `src/utils/mockAuth.ts`
- **Replace with**: `PUT /api/user/password`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  ```json
  {
    "currentPassword": "oldPassword",
    "newPassword": "newPassword"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Password updated successfully"
  }
  ```

### 5. Delete Account
- **File**: `src/components/Settings.tsx` (line ~155) and `src/components/Navbar.tsx` (line ~95)
- **Current**: `mockDeleteAccount()` simulation
- **Replace with**: `DELETE /api/user/account`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  ```json
  {
    "password": "currentPassword"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Account deleted successfully"
  }
  ```

## CGV Analysis Endpoints

### 6. Get History (All Sites)
- **File**: `src/components/History.tsx` (line ~8)
- **Current**: `mockHistoryData` array
- **Replace with**: `GET /api/analyses/history`
- **Headers**: `Authorization: Bearer {token}`
- **Response**:
  ```json
  [
    {
      "id": 1,
      "name": "Amazon",
      "url": "https://www.amazon.fr/gp/help/customer/display.html?nodeId=201909000",
      "score": 60,
      "date": "24/03/2026"
    },
    {
      "id": 2,
      "name": "Cdiscount",
      "url": "https://clients.cdiscount.com/Simple/Cgv.aspx",
      "score": 45,
      "date": "25/03/2026"
    }
  ]
  ```

### 7. Get Site History Detail
- **File**: `src/components/HistoryDetail.tsx` (line ~23)
- **Current**: `mockDatabase` object
- **Replace with**: `GET /api/analyses/site/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**:
  ```json
  {
    "id": "2",
    "name": "Cdiscount",
    "url": "https://clients.cdiscount.com/Simple/Cgv.aspx",
    "versions": [
      {
        "id": "v3",
        "date": "25/03/2026",
        "score": 45,
        "changes": [
          {
            "clause": "Collecte et utilisation des données personnelles",
            "content": "Description of the change...",
            "severity": "haut",
            "previousSeverity": "haut"
          }
        ],
        "clauses": [
          {
            "id": "c1",
            "title": "Collecte et utilisation des données personnelles",
            "severity": "haut",
            "score": 42,
            "summary": "Short summary...",
            "fullContent": "Full content...",
            "justification": "Justification..."
          }
        ]
      }
    ]
  }
  ```

### 8. Get Latest Report
- **File**: `src/components/Report.tsx` (line ~19)
- **Current**: `mockReportData` object
- **Replace with**: `GET /api/analyses/latest` or `GET /api/analyses/report/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**:
  ```json
  {
    "siteName": "Cdiscount",
    "siteUrl": "https://clients.cdiscount.com/Simple/Cgv.aspx",
    "analysisDate": "25/03/2026 à 15h42",
    "globalScore": 45,
    "clauses": [
      {
        "id": "c1",
        "title": "Collecte et utilisation des données personnelles",
        "severity": "haut",
        "score": 42,
        "summary": "Short summary...",
        "fullContent": "Full detailed content...",
        "justification": "Justification for the score..."
      }
    ]
  }
  ```

### 9. Get Dashboard Stats
- **File**: `src/components/Dashboard.tsx` (line ~7)
- **Current**: `mockDashboardData` object
- **Replace with**: `GET /api/analyses/dashboard`
- **Headers**: `Authorization: Bearer {token}`
- **Response**:
  ```json
  {
    "totalSites": 4,
    "averageScore": 67,
    "lastReport": {
      "name": "Cdiscount",
      "url": "https://clients.cdiscount.com/Simple/Cgv.aspx",
      "score": 45,
      "date": "25/03/2026",
      "id": 2
    },
    "bestRating": {
      "name": "Netflix",
      "score": 85,
      "id": 4
    },
    "worstRating": {
      "name": "Cdiscount",
      "score": 45,
      "id": 2
    },
    "recentAnalyses": [
      {
        "id": 2,
        "name": "Cdiscount",
        "score": 45,
        "date": "25/03/2026"
      }
    ]
  }
  ```

## Optional: Preferences Sync Endpoint

### 10. Save/Get User Preferences (Optional)
- **File**: `src/components/Preferences.tsx`
- **Current**: `chrome.storage.local` / `localStorage`
- **Option to add**: Backend sync for preferences
- **Save**: `PUT /api/user/preferences`
- **Get**: `GET /api/user/preferences`
- **Request/Response**:
  ```json
  [
    {
      "id": "c1",
      "label": "Collecte et utilisation des données personnelles",
      "checked": true,
      "order": 0
    }
  ]
  ```

## Implementation Steps

### Step 1: Create API Service File
Create `src/services/api.ts`:

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Helper to get auth token
const getAuthToken = async () => {
  const { getToken } = await import('@/utils/auth');
  return getToken();
};

// Helper for authenticated requests
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = await getAuthToken();
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
}

// Auth APIs
export const authAPI = {
  register: async (email: string, password: string) => {
    return fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(res => res.json());
  },

  login: async (email: string, password: string) => {
    return fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(res => res.json());
  },

  updateEmail: async (currentPassword: string, newEmail: string) => {
    return fetchWithAuth('/user/email', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newEmail }),
    });
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    return fetchWithAuth('/user/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  deleteAccount: async (password: string) => {
    return fetchWithAuth('/user/account', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    });
  },
};

// Analysis APIs
export const analysisAPI = {
  getHistory: async () => {
    return fetchWithAuth('/analyses/history');
  },

  getSiteHistory: async (id: string) => {
    return fetchWithAuth(`/analyses/site/${id}`);
  },

  getLatestReport: async () => {
    return fetchWithAuth('/analyses/latest');
  },

  getDashboardStats: async () => {
    return fetchWithAuth('/analyses/dashboard');
  },
};
```

### Step 2: Replace Mock Data in Components

#### History.tsx
Replace:
```typescript
const mockHistoryData = [...];
```
With:
```typescript
const [historyData, setHistoryData] = useState([]);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const fetchHistory = async () => {
    try {
      const data = await analysisAPI.getHistory();
      setHistoryData(data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setIsLoading(false);
    }
  };
  fetchHistory();
}, []);
```

#### HistoryDetail.tsx
Replace:
```typescript
const data = mockDatabase[id];
```
With:
```typescript
const [data, setData] = useState(null);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const fetchSiteHistory = async () => {
    try {
      const siteData = await analysisAPI.getSiteHistory(id);
      setData(siteData);
    } catch (error) {
      console.error('Failed to fetch site history:', error);
    } finally {
      setIsLoading(false);
    }
  };
  fetchSiteHistory();
}, [id]);
```

#### Report.tsx
Replace:
```typescript
const mockReportData = {...};
```
With:
```typescript
const [reportData, setReportData] = useState(null);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const fetchReport = async () => {
    try {
      const data = await analysisAPI.getLatestReport();
      setReportData(data);
    } catch (error) {
      console.error('Failed to fetch report:', error);
    } finally {
      setIsLoading(false);
    }
  };
  fetchReport();
}, []);
```

#### Dashboard.tsx
Replace:
```typescript
const mockDashboardData = {...};
```
With:
```typescript
const [dashboardData, setDashboardData] = useState(null);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  const fetchDashboard = async () => {
    try {
      const data = await analysisAPI.getDashboardStats();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };
  fetchDashboard();
}, []);
```

#### AuthForm.tsx
Replace:
```typescript
const result = await mockLogin(values.email, values.password);
const result = await mockRegister(values.email, values.password);
```
With:
```typescript
const result = await authAPI.login(values.email, values.password);
const result = await authAPI.register(values.email, values.password);
```

#### Settings.tsx
Replace:
```typescript
const result = await mockUpdateEmail(currentPassword, newEmail);
const result = await mockUpdatePassword(currentPassword, newPassword);
```
With:
```typescript
const result = await authAPI.updateEmail(currentPassword, newEmail);
const result = await authAPI.updatePassword(currentPassword, newPassword);
```

### Step 3: Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_API_URL=https://your-backend-api.com/api
```

## Summary

**All components are ready for API integration!** You just need to:

1. ✅ Create the API service file (`src/services/api.ts`)
2. ✅ Replace mock data with API calls in each component (add useEffect + useState)
3. ✅ Set up your backend API endpoints
4. ✅ Configure the API URL in `.env.local`
5. ✅ Remove `src/utils/mockAuth.ts` (or keep for testing)

**Current State:**
- ✅ Frontend JWT handling (chrome.storage.local / localStorage)
- ✅ Protected routes
- ✅ Form validation (Formik + Yup)
- ✅ User preferences (local storage, optionally sync to backend)
- ✅ All UI components complete and responsive
- ✅ Consistent data structure across all pages

**What's Mock vs Real:**
- 🔴 Authentication: Mock (browser storage only)
- 🔴 CGV Analysis data: Mock (hardcoded objects)
- 🟢 JWT storage: Real (using browser APIs)
- 🟢 Form validation: Real (client-side validation ready)
- 🟢 User preferences: Real (local storage, ready for backend sync)

**Note:** The mock authentication system uses plain text passwords stored in browser storage. This is ONLY for frontend testing and must be replaced with real backend authentication before any production use.
