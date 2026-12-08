// Leitura do endpoint sanitizado do Astro AI Office (server-side proxy do Habblaud).
import type { AstroOfficeData } from '../../../shared/astro-ai-office';

export type { AstroOfficeActivity, AstroOfficeAgent, AstroOfficeData, AstroOfficeTask } from '../../../shared/astro-ai-office';

export async function fetchAstroOfficeData(): Promise<AstroOfficeData> {
  const response = await fetch('/api/integrations/astro-ai-office', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Astro AI Office indisponível');
  return response.json() as Promise<AstroOfficeData>;
}
