import { getToken } from '@/utils/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export type Severity = 'low' | 'medium' | 'high';
export type Rating = 'red' | 'orange' | 'green';

export interface Clause {
  type: string;
  content: string;
  severity: Severity;
  score_impact: number;
}

export interface Report {
  id?: number;
  site: string;
  analyzed_at: string;
  clauses: Clause[];
  global_score: number;
  rating: Rating;
}

/**
 * Get Authorization header with JWT token
 */
async function getAuthHeaders(): Promise<HeadersInit> {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Get all reports for the current user
 */
export async function getAllReports(): Promise<Report[]> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/reports`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch reports: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching reports:', error);
    throw error;
  }
}

/**
 * Get a specific report by ID
 */
export async function getReportById(id: number): Promise<Report> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/reports/${id}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch report: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching report:', error);
    throw error;
  }
}

/**
 * Get all reports for a specific site
 */
export async function getReportsBySite(siteName: string): Promise<Report[]> {
  try {
    const allReports = await getAllReports();
    return allReports.filter(report => report.site === siteName);
  } catch (error) {
    console.error('Error fetching reports by site:', error);
    throw error;
  }
}

/**
 * Analyze CGV from text
 */
export async function analyzeFromText(cgvText: string): Promise<Report> {
  try {
    const token = await getToken();
    const response = await fetch(`${API_URL}/reports/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
        'Authorization': `Bearer ${token}`,
      },
      body: cgvText,
    });

    if (!response.ok) {
      throw new Error(`Failed to analyze text: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error analyzing text:', error);
    throw error;
  }
}

/**
 * Analyze CGV from PDF
 */
export async function analyzeFromPdf(file: File): Promise<Report> {
  try {
    const token = await getToken();
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_URL}/reports/pdf`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Failed to analyze PDF: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error analyzing PDF:', error);
    throw error;
  }
}

/**
 * Delete a report by ID
 */
export async function deleteReport(id: number): Promise<void> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/reports/${id}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      throw new Error(`Failed to delete report: ${response.status}`);
    }
  } catch (error) {
    console.error('Error deleting report:', error);
    throw error;
  }
}

/**
 * Map backend severity to frontend severity
 */
export function mapSeverity(backendSeverity: Severity): 'bas' | 'moyen' | 'haut' {
  const severityMap = {
    'low': 'bas' as const,
    'medium': 'moyen' as const,
    'high': 'haut' as const,
  };
  return severityMap[backendSeverity];
}
