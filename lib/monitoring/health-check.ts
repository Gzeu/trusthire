import { NextRequest, NextResponse } from 'next/server';

interface HealthCheck {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  apis: {
    collect: boolean;
    validate: boolean;
    analytics: boolean;
    export: boolean;
  };
  database: {
    connected: boolean;
    records: number;
  };
}

const startTime = Date.now();

export function getMemoryUsage() {
  const usage = process.memoryUsage();
  return {
    used: Math.round(usage.heapUsed / 1024 / 1024), // MB
    total: Math.round(usage.heapTotal / 1024 / 1024), // MB
    percentage: Math.round((usage.heapUsed / usage.heapTotal) * 100)
  };
}

export async function checkAPIHealth(): Promise<{ collect: boolean; validate: boolean; analytics: boolean; export: boolean }> {
  // These data routes are POST-only; probe their liveness with a minimal POST
  // and treat 400/405/429 as "mounted and responding" (never 404/5xx).
  const apis = ['collect', 'validate', 'analytics', 'export'] as const;
  const base = process.env.HEALTH_PROBE_BASE_URL || 'http://127.0.0.1:3000';
  const probes = apis.map(async (api) => {
    try {
      const response = await fetch(`${base}/api/data/${api}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
        signal: AbortSignal.timeout(1500),
      });
      return [api, response.status !== 404 && response.status < 500] as const;
    } catch {
      return [api, false] as const;
    }
  });
  const results = await Promise.all(probes);
  return {
    collect: results[0][1],
    validate: results[1][1],
    analytics: results[2][1],
    export: results[3][1],
  };
}

export function getDatabaseStats() {
  // In production, this would check actual database connection
  // For now, return mock stats
  return {
    connected: true,
    records: 0 // Would be actual count from database
  };
}

export async function getHealthStatus(): Promise<HealthCheck> {
  const memory = getMemoryUsage();
  const apis = await checkAPIHealth();
  const database = getDatabaseStats();
  
  const allAPIsHealthy = Object.values(apis).every(status => status);
  const isHealthy = allAPIsHealthy && database.connected && memory.percentage < 90;
  
  return {
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: Date.now() - startTime,
    memory,
    apis,
    database
  };
}

export async function GET(req: NextRequest) {
  try {
    const health = await getHealthStatus();
    
    const statusCode = health.status === 'healthy' ? 200 : 503;
    
    return NextResponse.json(health, {
      status: statusCode,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    
  } catch (error) {
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error'
    }, {
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  }
}
