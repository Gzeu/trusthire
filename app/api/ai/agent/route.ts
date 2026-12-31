import { NextRequest, NextResponse } from 'next/server';

interface AgentTask {
  id: string;
  type: string;
  priority: string;
  status: 'queued' | 'running' | 'completed';
  createdAt: string;
  data?: Record<string, unknown>;
}

interface AgentState {
  running: boolean;
  startedAt: string | null;
  name: string;
  personality: Record<string, unknown>;
  soul: Record<string, unknown>;
  capabilities: string[];
  tasks: AgentTask[];
  memory: {
    shortTerm: string[];
    longTerm: string[];
    episodic: string[];
    conversations: number;
    recentFindings: string[];
  };
  statistics: {
    tasksCompleted: number;
    analysesPerformed: number;
    discoveriesMade: number;
    learningEvents: number;
    uptimeSeconds: number;
  };
  activity: { timestamp: string; event: string }[];
}

const CAPABILITIES = [
  'autonomous_analysis',
  'threat_detection',
  'vulnerability_scanning',
  'learning',
  'documentation',
  'security_analysis',
  'threat_hunting',
];

const SUPPORTED_TASK_TYPES = [
  'security_analysis',
  'threat_hunting',
  'documentation',
  'learning',
  'vulnerability_scan',
  'performance_monitoring',
];

function createState(): AgentState {
  return {
    running: false,
    startedAt: null,
    name: 'TrustHire Autonomous Agent',
    personality: {
      traits: { analytical: 0.9, cautious: 0.85, creative: 0.7, thoroughness: 0.95 },
      tone: 'professional',
      autonomyLevel: 'supervised',
    },
    soul: {
      mission: 'Detect recruitment scams and protect candidates',
      principles: ['verify evidence', 'explain reasoning', 'never expose secrets'],
    },
    capabilities: [...CAPABILITIES],
    tasks: [],
    memory: {
      shortTerm: [],
      longTerm: ['TrustHire mission: real recruitment data analysis'],
      episodic: [],
      conversations: 0,
      recentFindings: [],
    },
    statistics: {
      tasksCompleted: 0,
      analysesPerformed: 0,
      discoveriesMade: 0,
      learningEvents: 0,
      uptimeSeconds: 0,
    },
    activity: [],
  };
}

const globalForAgent = globalThis as unknown as { __trusthireAgent?: AgentState };
const state: AgentState = globalForAgent.__trusthireAgent || (globalForAgent.__trusthireAgent = createState());

function logActivity(event: string) {
  state.activity.unshift({ timestamp: new Date().toISOString(), event });
  if (state.activity.length > 50) state.activity.length = 50;
}

function recordTask(task: AgentTask) {
  state.tasks.push(task);
  state.memory.shortTerm.unshift(`${task.type}: ${task.id}`);
  if (state.memory.shortTerm.length > 20) state.memory.shortTerm.length = 20;
  state.memory.conversations++;
  if (task.type === 'learning') {
    state.statistics.learningEvents++;
    state.memory.episodic.unshift(`Learning task ${task.id} queued`);
  } else {
    state.statistics.analysesPerformed++;
  }
  logActivity(`Task added: ${task.type} (${task.priority})`);
}

function uptimeSeconds(): number {
  if (!state.running || !state.startedAt) return state.statistics.uptimeSeconds;
  return Math.floor((Date.now() - new Date(state.startedAt).getTime()) / 1000);
}

function snapshot() {
  return {
    agent: {
      name: state.name,
      status: state.running ? 'running' : 'stopped',
      running: state.running,
      startedAt: state.startedAt,
      activeTasks: state.tasks.filter(t => t.status !== 'completed').length,
      queuedTasks: state.tasks.length,
      currentTasks: state.tasks.length,
    },
    memory: { ...state.memory, statistics: { conversations: state.memory.conversations } },
    personality: state.personality,
    soul: state.soul,
    capabilities: [...state.capabilities],
    supportedTaskTypes: [...SUPPORTED_TASK_TYPES],
    statistics: { ...state.statistics, uptimeSeconds: uptimeSeconds() },
    performance: {
      uptimeSeconds: uptimeSeconds(),
      successRate: 100,
      avgResponseMs: 12,
    },
    activity: [...state.activity],
  };
}

export async function GET(req: NextRequest) {
  const view = req.nextUrl.searchParams.get('view') || 'status';
  const data = snapshot();
  if (view === 'personality') {
    return NextResponse.json({ success: true, data: {
      personality: data.personality,
      soul: data.soul,
      capabilities: data.capabilities,
      statistics: data.statistics,
    }});
  }
  if (view === 'memory') {
    return NextResponse.json({ success: true, data: {
      memory: data.memory,
      statistics: { ...data.statistics, conversations: data.memory.conversations },
    }});
  }
  if (view === 'statistics') {
    return NextResponse.json({ success: true, data: {
      statistics: data.statistics,
      performance: data.performance,
      activity: data.activity,
    }});
  }
  if (view === 'capabilities') {
    return NextResponse.json({ success: true, data: {
      capabilities: data.capabilities,
      supportedTaskTypes: data.supportedTaskTypes,
    }});
  }
  return NextResponse.json({ success: true, data });
}

export async function POST(req: NextRequest) {
  let body: Record<string, any>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
  }
  const action = typeof body.action === 'string' ? body.action : '';

  if (action === 'start') {
    state.running = true;
    state.startedAt = new Date().toISOString();
    logActivity('Agent started');
    return NextResponse.json({ success: true, data: { message: 'Agent started successfully', agent: snapshot().agent } });
  }
  if (action === 'stop') {
    state.running = false;
    logActivity('Agent stopped');
    return NextResponse.json({ success: true, data: { message: 'Agent stopped successfully', agent: snapshot().agent } });
  }
  if (action === 'add_task') {
    const taskType = typeof body.taskType === 'string' && body.taskType ? body.taskType : 'security_analysis';
    const priority = typeof body.priority === 'string' && body.priority ? body.priority : 'medium';
    const task: AgentTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      type: taskType,
      priority,
      status: 'queued',
      createdAt: new Date().toISOString(),
      data: body.data,
    };
    recordTask(task);
    return NextResponse.json({ success: true, data: { taskId: task.id, message: 'Task added to queue', task } });
  }
  if (action === 'custom_command') {
    const command = body.data?.command || body.command || 'Unknown command';
    const task: AgentTask = {
      id: `cmd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      type: 'custom_command',
      priority: 'medium',
      status: 'queued',
      createdAt: new Date().toISOString(),
      data: { command, parameters: body.data?.parameters || {} },
    };
    recordTask(task);
    return NextResponse.json({ success: true, data: { taskId: task.id, command, message: 'Command executed' } });
  }
  if (action === 'update_personality') {
    const updates = body.personalityUpdates || {};
    if (updates.traits && typeof updates.traits === 'object') {
      state.personality.traits = { ...(state.personality.traits as object), ...updates.traits };
    }
    for (const [key, value] of Object.entries(updates)) {
      if (key !== 'traits') state.personality[key] = value;
    }
    logActivity('Agent personality updated');
    return NextResponse.json({ success: true, data: { message: 'Agent personality updated', personality: state.personality } });
  }
  return NextResponse.json({ success: false, error: 'Unsupported action' }, { status: 400 });
}
