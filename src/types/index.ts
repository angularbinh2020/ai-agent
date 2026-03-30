/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TaskStatus = 'pending' | 'in-progress' | 'done' | 'failed';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  progress: number;
  logs: string[];
  createdAt: string;
  updatedAt: string;
  result?: any;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  taskId?: string;
}
