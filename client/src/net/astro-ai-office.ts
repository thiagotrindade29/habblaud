// Tipos e leitura do endpoint sanitizado do Astro AI Office (server-side proxy do Habblaud).
export interface AstroOfficeTask {
  task_id: string;
  title: string;
  status: string;
}

export interface AstroOfficeAgent {
  agent_id: string;
  name: string;
  current_status: string;
  current_tasks: AstroOfficeTask[];
  last_execution_status: string | null;
  last_execution: string | null;
}

export interface AstroOfficeActivity {
  id: string;
  task_id: string | null;
  agent_id: string;
  status: string;
  started_at: string | null;
  duration_seconds: number | null;
}

export interface AstroOfficeData {
  agents: AstroOfficeAgent[];
  activity: AstroOfficeActivity[];
  updated_at: string;
}

export async function fetchAstroOfficeData(): Promise<AstroOfficeData> {
  const response = await fetch('/api/integrations/astro-ai-office', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Astro AI Office indisponível');
  return response.json() as Promise<AstroOfficeData>;
}
