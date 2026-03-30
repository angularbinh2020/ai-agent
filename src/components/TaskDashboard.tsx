/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle, XCircle, Clock, Loader2, Terminal, ExternalLink } from 'lucide-react';
import { Task } from '../types/index.ts';

interface TaskDashboardProps {
  tasks: Task[];
  onSelectTask: (taskId: string) => void;
  selectedTaskId?: string;
}

export const TaskDashboard: React.FC<TaskDashboardProps> = ({ tasks, onSelectTask, selectedTaskId }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'failed': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'in-progress': return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      default: return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
      <div className="p-4 border-b border-black/5 bg-black/5 flex items-center justify-between">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <Terminal className="w-5 h-5" />
          Nhiệm vụ
        </h2>
        <span className="text-xs font-mono text-gray-500">{tasks.length} tasks</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-50 space-y-2">
            <Clock className="w-10 h-10" />
            <p className="text-sm">Chưa có nhiệm vụ nào.</p>
          </div>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => onSelectTask(task.id)}
            className={`p-4 rounded-xl border transition-all cursor-pointer group ${
              selectedTaskId === task.id
                ? 'bg-black/5 border-black/20 shadow-sm'
                : 'bg-white border-black/5 hover:border-black/10'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 overflow-hidden">
                {getStatusIcon(task.status)}
                <h3 className="font-medium truncate text-sm">{task.title}</h3>
              </div>
              <span className="text-[10px] text-gray-400 font-mono">
                {new Date(task.createdAt).toLocaleTimeString()}
              </span>
            </div>
            
            <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden mb-2">
              <div 
                className={`h-full transition-all duration-500 ${
                  task.status === 'failed' ? 'bg-red-500' : 
                  task.status === 'done' ? 'bg-emerald-500' : 'bg-blue-500'
                }`}
                style={{ width: `${task.progress}%` }}
              />
            </div>
            
            <div className="flex items-center justify-between text-[10px]">
              <span className={`font-medium uppercase tracking-wider ${
                task.status === 'failed' ? 'text-red-500' : 
                task.status === 'done' ? 'text-emerald-500' : 
                task.status === 'in-progress' ? 'text-blue-500' : 'text-gray-400'
              }`}>
                {task.status}
              </span>
              <span className="text-gray-500">{task.progress}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
