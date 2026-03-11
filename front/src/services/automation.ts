export type AutomationRunStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface AutomationCandidate {
  id: number;
  sourceName: string;
  title: string;
  articleUrl: string;
  publishedAt: string | null;
  score: number | null;
  summary: string | null;
}

export interface AutomationRun {
  id: number;
  status: AutomationRunStatus;
  currentStep: string | null;
  selectedSource: string | null;
  selectedTitle: string | null;
  selectedUrl: string | null;
  selectedReason: string | null;
  generatedTitle: string | null;
  markdownContent: string | null;
  htmlContent: string | null;
  coverImageUrl: string | null;
  wechatMediaId: string | null;
  wechatThumbMediaId: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  finishedAt: string | null;
  candidates: AutomationCandidate[];
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function createAutomationRun(): Promise<AutomationRun> {
  return request<AutomationRun>('/api/automation/runs', {
    method: 'POST',
  });
}

export function getAutomationRun(runId: number): Promise<AutomationRun> {
  return request<AutomationRun>(`/api/automation/runs/${runId}`);
}

export function getLatestAutomationRun(): Promise<AutomationRun> {
  return request<AutomationRun>('/api/automation/runs/latest');
}
