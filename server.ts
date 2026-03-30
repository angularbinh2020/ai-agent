/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import fs from 'fs/promises';
import { LMStudioClient } from './src/lib/agent/LMStudioClient.ts';
import { TaskManager } from './src/lib/agent/TaskManager.ts';
import { FileSystemGuard } from './src/lib/agent/FileSystemGuard.ts';
import { WebCrawler } from './src/lib/agent/WebCrawler.ts';
import { CodeGenerator } from './src/lib/agent/CodeGenerator.ts';
import { AgentOrchestrator } from './src/lib/agent/AgentOrchestrator.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // Configuration
  const WORKSPACE_PATH = path.resolve(process.cwd(), 'workspace');
  const LOGS_DIR = path.resolve(process.cwd(), 'logs');
  const LM_STUDIO_URL = process.env.LM_STUDIO_URL || 'http://192.168.1.155:1234/v1';
  const LM_STUDIO_MODEL = process.env.LM_STUDIO_MODEL || 'qwen/qwen3.5-9b';

  // Initialize components
  const lmStudio = new LMStudioClient({ baseUrl: LM_STUDIO_URL, model: LM_STUDIO_MODEL });
  const taskManager = new TaskManager(LOGS_DIR);
  const fsGuard = new FileSystemGuard(WORKSPACE_PATH);
  const webCrawler = new WebCrawler();
  const codeGenerator = new CodeGenerator(lmStudio, fsGuard);
  const orchestrator = new AgentOrchestrator(lmStudio, taskManager, fsGuard, webCrawler, codeGenerator);

  // Ensure directories exist
  await fs.mkdir(WORKSPACE_PATH, { recursive: true });
  await fs.mkdir(LOGS_DIR, { recursive: true });

  // API Routes
  app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const task = taskManager.createTask(message.substring(0, 50) + '...');
    
    // Process task asynchronously
    orchestrator.processTask(task.id, message);
    
    res.json({ taskId: task.id });
  });

  app.get('/api/tasks', (req, res) => {
    res.json(taskManager.getAllTasks());
  });

  app.get('/api/tasks/:id', (req, res) => {
    const task = taskManager.getTask(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  });

  app.get('/api/logs/:taskId', async (req, res) => {
    const logs = await taskManager.getLogs(req.params.taskId);
    res.json(logs);
  });

  // SSE for task updates
  app.get('/api/tasks/:id/progress', (req, res) => {
    const taskId = req.params.id;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendUpdate = () => {
      const task = taskManager.getTask(taskId);
      if (task) {
        res.write(`data: ${JSON.stringify(task)}\n\n`);
        if (task.status === 'done' || task.status === 'failed') {
          clearInterval(interval);
          res.end();
        }
      } else {
        clearInterval(interval);
        res.end();
      }
    };

    const interval = setInterval(sendUpdate, 1000);
    sendUpdate();

    req.on('close', () => clearInterval(interval));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Workspace: ${WORKSPACE_PATH}`);
    console.log(`Logs: ${LOGS_DIR}`);
  });
}

startServer().catch(console.error);
