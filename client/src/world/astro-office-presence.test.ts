import { describe, expect, it } from 'vitest';
import type { RoomInfo } from '../../../shared/types';
import type { AstroOfficeAgent } from '../net/astro-ai-office';
import { ASTRO_AGENT_PREFIX, ASTRO_ROOM_ID, buildAstroPresence } from './astro-office-presence';

const agents: AstroOfficeAgent[] = [
  { agent_id: 'qa_engineer', name: 'QA Engineer', current_status: 'idle', current_tasks: [], last_execution_status: null, last_execution: null },
  { agent_id: 'software_engineer', name: 'Software Engineer', current_status: 'executing', current_tasks: [{ task_id: 'task-1', title: 'Implement API', status: 'in_progress' }], last_execution_status: 'running', last_execution: null },
  { agent_id: 'ui_ux_designer', name: 'UI/UX Designer', current_status: 'idle', current_tasks: [], last_execution_status: null, last_execution: null },
];

const room: RoomInfo = { id: '/projects/astro-ai-office', name: 'Astro', path: 'C:/projects/astro-ai-office', slot: 2, seed: 25, createdAt: 0 };

describe('presença visual do Astro AI Office', () => {
  it('ordena os três agentes, mapeia status e cria identidades e sala estáveis sem tarefas locais', () => {
    const first = buildAstroPresence(agents, [], new Map(), 100);
    const second = buildAstroPresence([...agents, agents[1]], [], first.statusByAgent, 200);
    expect(first.room?.id).toBe(ASTRO_ROOM_ID);
    expect(first.agents.map((agent) => agent.id)).toEqual([
      `${ASTRO_AGENT_PREFIX}ui_ux_designer`, `${ASTRO_AGENT_PREFIX}software_engineer`, `${ASTRO_AGENT_PREFIX}qa_engineer`,
    ]);
    expect(first.agents.map((agent) => agent.status)).toEqual(['idle', 'working', 'idle']);
    expect(first.agents[1].tasks).toEqual([]);
    expect(first.agents[1].recent).toEqual([]);
    expect(first.agents[1].title).toContain('Implement API');
    expect(first.agents[1].title).toContain('Última execução: running');
    expect(second.agents[1].seed).toBe(first.agents[1].seed);
    expect(second.agents[1].statusSince).toBe(100);
    expect(second.agents).toHaveLength(3);
  });

  it('preserva início do status enquanto ele não muda e reinicia ao mudar', () => {
    const running = buildAstroPresence(agents, [], new Map(), 100);
    const stillRunning = buildAstroPresence(agents, [], running.statusByAgent, 200);
    const nowIdle = buildAstroPresence(agents.map((agent) => agent.agent_id === 'software_engineer' ? { ...agent, current_status: 'idle' } : agent), [], stillRunning.statusByAgent, 300);
    expect(stillRunning.agents[1].statusSince).toBe(100);
    expect(nowIdle.agents[1].status).toBe('idle');
    expect(nowIdle.agents[1].statusSince).toBe(300);
  });

  it('usa a sala Astro já existente quando disponível', () => {
    const result = buildAstroPresence(agents, [room], new Map(), 100);
    expect(result.room).toBeUndefined();
    expect(result.agents.every((agent) => agent.roomId === room.id)).toBe(true);
  });
});
