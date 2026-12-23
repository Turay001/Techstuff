export type AiWorkspace = { id: number; name: string; ownerName: string; ownerEmail: string; plan: string }
export type AiAgent = {
  id: string; slug: string; name: string; description: string; category: string; status: string; visibility: string;
  isTemplate: boolean; pricing: any; capabilities: string[]; tools: string[]; integrations: string[];
  specification: any; guardrails: any; currentVersionId: string | null; createdAt: string; updatedAt: string;
}
export type BuildStep = { stage: string; label: string; status: string; message?: string | null; startedAt?: string | null; completedAt?: string | null }
export type AiBuild = {
  id: string; workspaceId: number; status: string; currentStage: string; currentStageLabel: string;
  progressMessage?: string | null; request: any; n8nExecutionId?: string | null; resultAgentId?: string | null;
  resultVersionId?: string | null; errorCode?: string | null; errorMessage?: string | null; retryable?: boolean;
  createdAt: string; updatedAt: string; completedAt?: string | null; steps: BuildStep[];
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    ...init,
  })
  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : null
  if (!res.ok) {
    const err: any = new Error((data as any)?.error?.message || 'Request failed.')
    err.status = res.status
    err.fields = (data as any)?.error?.fields
    err.data = data
    throw err
  }
  if (data === null) {
    const err: any = new Error('The server returned an unexpected response. Please try again.')
    err.status = res.status
    err.data = null
    throw err
  }
  return data as T
}

export const aiApi = {
  me: () => request<{ workspace: AiWorkspace }>('/api/v1/ai/auth/me'),
  register: (body: any) => request<{ workspace: AiWorkspace }>('/api/v1/ai/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => request<{ workspace: AiWorkspace }>('/api/v1/ai/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/api/v1/ai/auth/logout', { method: 'POST' }),
  marketplace: () => request<{ items: AiAgent[] }>('/api/v1/ai/marketplace'),
  marketplaceAgent: (slug: string) => request<{ agent: AiAgent }>(`/api/v1/ai/marketplace/${encodeURIComponent(slug)}`),
  agents: () => request<{ items: AiAgent[] }>('/api/v1/ai/agents'),
  agent: (id: string) => request<{ agent: AiAgent; versions: any[] }>(`/api/v1/ai/agents/${encodeURIComponent(id)}`),
  publishAgent: (id: string) => request(`/api/v1/ai/agents/${encodeURIComponent(id)}/publish`, { method: 'POST' }),
  pauseAgent: (id: string) => request(`/api/v1/ai/agents/${encodeURIComponent(id)}/pause`, { method: 'POST' }),
  createBuild: (body: any, idempotencyKey: string) => request<{ build: AiBuild; duplicate: boolean }>('/api/v1/agent-builds', { method: 'POST', headers: { 'x-idempotency-key': idempotencyKey }, body: JSON.stringify(body) }),
  builds: () => request<{ items: AiBuild[] }>('/api/v1/agent-builds'),
  build: (id: string) => request<{ build: AiBuild }>(`/api/v1/agent-builds/${encodeURIComponent(id)}`),
  retryBuild: (id: string) => request<{ build: AiBuild }>(`/api/v1/agent-builds/${encodeURIComponent(id)}/retry`, { method: 'POST' }),
  cancelBuild: (id: string) => request<{ build: AiBuild }>(`/api/v1/agent-builds/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
}

export const CATEGORY_OPTIONS: Record<string, string> = {
  customer_support: 'Customer Support',
  sales: 'Sales',
  education_tutor: 'Education Tutor',
  personal_productivity: 'Personal Productivity',
  marketing: 'Marketing',
  operations: 'Operations',
  hr_recruiting: 'HR & Recruiting',
  research_analysis: 'Research & Analysis',
  internal_knowledge: 'Internal Knowledge',
}

// Legacy category names are kept so older agents still show a readable label.
export const CATEGORY_LABELS: Record<string, string> = {
  ...CATEGORY_OPTIONS,
  sales_marketing: 'Sales & Marketing',
  education: 'Education',
  research: 'Research',
  data_analysis: 'Data Analysis',
  technology: 'Technology',
  business_automation: 'Business Automation',
  custom_agents: 'Custom Agents',
}
