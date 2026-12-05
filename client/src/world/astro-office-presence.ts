// Converte observabilidade Astro em presenças visuais da simulação local. Não cria Tasks, Activities ou registros.
import type { AgentInfo, RoomInfo } from '../../../shared/types';
import { tr } from '../../../shared/i18n';
import type { AstroOfficeAgent } from '../net/astro-ai-office';

export const ASTRO_ROOM_ID = 'external:astro-ai-office';
export const ASTRO_AGENT_PREFIX = 'external:astro-ai-office:';

export interface AstroPresenceStatus {
  status: AgentInfo['status'];
  statusSince: number;
}

export interface AstroPresence {
  room?: RoomInfo;
  agents: AgentInfo[];
  statusByAgent: Map<string, AstroPresenceStatus>;
}

const ROLE_ORDER: Record<string, number> = {
  ui_ux_designer: 0,
  software_engineer: 1,
  qa_engineer: 2,
};

const ROLES: Record<string, string> = {
  ui_ux_designer: 'UI/UX Designer',
  software_engineer: 'Software Engineer',
  qa_engineer: 'QA Engineer',
};

function stableSeed(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return hash >>> 0;
}

function astroProjectRoom(rooms: readonly RoomInfo[]): RoomInfo | undefined {
  return rooms.find((room) => {
    const basename = (room.path || room.name).replace(/\\/g, '/').split('/').pop()?.toLowerCase();
    return basename === 'astro-ai-office' || basename === 'astro-ai-officer';
  });
}

export function buildAstroPresence(
  source: readonly AstroOfficeAgent[],
  rooms: readonly RoomInfo[],
  previous: ReadonlyMap<string, AstroPresenceStatus>,
  now: number,
): AstroPresence {
  const unique = new Map<string, AstroOfficeAgent>();
  for (const agent of source) if (agent.agent_id && !unique.has(agent.agent_id)) unique.set(agent.agent_id, agent);
  const ordered = [...unique.values()].sort((a, b) =>
    (ROLE_ORDER[a.agent_id] ?? 99) - (ROLE_ORDER[b.agent_id] ?? 99) || a.agent_id.localeCompare(b.agent_id),
  );
  const existingRoom = astroProjectRoom(rooms);
  const roomId = existingRoom?.id ?? ASTRO_ROOM_ID;
  const room: RoomInfo | undefined = existingRoom || !ordered.length ? undefined : {
    id: ASTRO_ROOM_ID,
    name: tr('Astro AI Office · agentes externos'),
    path: 'astro-ai-office://agents',
    slot: Math.max(-1, ...rooms.map((item) => item.slot)) + 1,
    seed: stableSeed(ASTRO_ROOM_ID),
    createdAt: 0,
  };
  const statusByAgent = new Map<string, AstroPresenceStatus>();
  const agents = ordered.map((item): AgentInfo => {
    const id = `${ASTRO_AGENT_PREFIX}${item.agent_id}`;
    const status: AgentInfo['status'] = item.current_status === 'executing' ? 'working' : 'idle';
    const prior = previous.get(item.agent_id);
    const current = { status, statusSince: prior?.status === status ? prior.statusSince : now };
    statusByAgent.set(item.agent_id, current);
    const seed = stableSeed(id);
    const currentTask = item.current_tasks.map((task) => task.title || task.task_id).filter(Boolean).join(', ') || '—';
    const lastExecution = item.last_execution ? new Date(item.last_execution).toLocaleString() : tr('sem registro');
    const execution = tr('Última execução: {0} · {1}', [item.last_execution_status || tr('sem registro'), lastExecution]);
    return {
      id,
      externalSource: 'astro-ai-office',
      kind: 'main',
      roomId,
      name: item.name || ROLES[item.agent_id] || item.agent_id,
      look: seed % 2 ? 'f' : 'm',
      role: ROLES[item.agent_id] || item.agent_id,
      title: `${tr('Tarefa')}: ${currentTask} · ${execution}`,
      sessionId: id,
      account: 'astro-ai-office',
      status,
      recent: [],
      tasks: [],
      startedAt: 0,
      lastEventAt: now,
      statusSince: current.statusSince,
      stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
      seed,
    };
  });
  return { ...(room ? { room } : {}), agents, statusByAgent };
}
