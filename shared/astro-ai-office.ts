// Formato do endpoint sanitizado do Astro AI Office (proxy do servidor do Habblaud), usado pelo painel e pelo mundo.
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
