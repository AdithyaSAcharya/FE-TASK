import { http, HttpResponse, delay } from 'msw';
import { mockApps, mockGraphs } from './data';

let appsListFailedOnce = false;
const failedGraphApps = new Set<string>();

export const handlers = [
  http.get('/api/apps', async () => {
    await delay(400);

    // ~10% chance of error for testing error state, but never fail twice
    if (!appsListFailedOnce && Math.random() < 0.1) {
      appsListFailedOnce = true;
      return HttpResponse.json(
        { error: 'Internal Server Error' },
        { status: 500 }
      );
    }

    return HttpResponse.json({ data: mockApps });
  }),

  http.get('/api/apps/:appId/graph', async ({ params }) => {
    await delay(600);

    const { appId } = params;
    const appIdStr = appId as string;

    // ~15% chance of error, but guarantee success on retry
    if (!failedGraphApps.has(appIdStr) && Math.random() < 0.15) {
      failedGraphApps.add(appIdStr);
      return HttpResponse.json(
        { error: 'Failed to fetch graph data' },
        { status: 500 }
      );
    }

    const graph = mockGraphs[appId as string];
    if (!graph) {
      return HttpResponse.json(
        { error: 'App not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json({ data: graph });
  }),
];
