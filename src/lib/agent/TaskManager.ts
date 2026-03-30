/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { v4 as uuidv4 } from 'uuid';
import { Task, TaskStatus } from '../../types/index.ts';
import fs from 'fs/promises';
import path from 'path';

export class TaskManager {
  private tasks: Map<string, Task> = new Map();
  private logsDir: string;

  constructor(logsDir: string) {
    this.logsDir = path.resolve(logsDir);
    this.initLogsDir();
  }

  private async initLogsDir() {
    try {
      await fs.mkdir(this.logsDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create logs directory:', error);
    }
  }

  createTask(title: string): Task {
    const id = uuidv4();
    const now = new Date().toISOString();
    const task: Task = {
      id,
      title,
      status: 'pending',
      progress: 0,
      logs: [],
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(id, task);
    this.log(id, `Task "${title}" created.`);
    return task;
  }

  getTask(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  getAllTasks(): Task[] {
    return Array.from(this.tasks.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateTaskStatus(id: string, status: TaskStatus, progress?: number, result?: any) {
    const task = this.tasks.get(id);
    if (task) {
      task.status = status;
      if (progress !== undefined) task.progress = progress;
      if (result !== undefined) task.result = result;
      task.updatedAt = new Date().toISOString();
      this.tasks.set(id, task);
      this.log(id, `Status updated to ${status}. Progress: ${task.progress}%`);
    }
  }

  async log(id: string, message: string) {
    const task = this.tasks.get(id);
    if (task) {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] ${message}`;
      task.logs.push(logMessage);
      
      // Also write to log file
      const logFile = path.join(this.logsDir, `${id}.log`);
      await fs.appendFile(logFile, logMessage + '\n', 'utf-8');
    }
  }

  async getLogs(id: string): Promise<string[]> {
    const task = this.tasks.get(id);
    return task ? task.logs : [];
  }
}
