import express from 'express';
import cors from 'cors';
import { initDatabase, getLatestRun, getRun } from './db.js';
import { config } from './config.js';
import { startAutomationRun } from './services/automation-pipeline.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

app.post('/api/automation/runs', async (_request, response, next) => {
  try {
    const run = await startAutomationRun();
    response.status(201).json(run);
  } catch (error) {
    next(error);
  }
});

app.get('/api/automation/runs/latest', async (_request, response, next) => {
  try {
    const run = await getLatestRun();
    if (!run) {
      response.status(404).json({ message: '暂无自动发布任务' });
      return;
    }

    response.json(run);
  } catch (error) {
    next(error);
  }
});

app.get('/api/automation/runs/:id', async (request, response, next) => {
  try {
    const run = await getRun(Number(request.params.id));
    if (!run) {
      response.status(404).json({ message: '任务不存在' });
      return;
    }

    response.json(run);
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : '服务器内部错误';
  response.status(500).json({ message });
});

await initDatabase();

app.listen(config.port, () => {
  console.log(`Backend listening on http://127.0.0.1:${config.port}`);
});
