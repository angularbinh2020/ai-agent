/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { ChatWindow } from './components/ChatWindow.tsx';
import { TaskDashboard } from './components/TaskDashboard.tsx';
import { LogViewer } from './components/LogViewer.tsx';
import { Task, Message } from './types/index.ts';
import { v4 as uuidv4 } from 'uuid';
import { LayoutDashboard, MessageSquare, Terminal } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks' | 'logs'>('chat');

  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 5000);
    return () => clearInterval(interval);
  }, [fetchTasks]);

  // SSE for active task
  useEffect(() => {
    if (!selectedTaskId) return;

    const eventSource = new EventSource(`/api/tasks/${selectedTaskId}/progress`);
    
    eventSource.onmessage = (event) => {
      const updatedTask: Task = JSON.parse(event.data);
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
      
      // If task is done and it was the last one sent, add assistant message
      if (updatedTask.status === 'done' && updatedTask.result?.response) {
        setMessages(prev => {
          if (prev.some(m => m.taskId === updatedTask.id && m.role === 'assistant')) return prev;
          return [...prev, {
            id: uuidv4(),
            role: 'assistant',
            content: updatedTask.result.response,
            timestamp: new Date().toISOString(),
            taskId: updatedTask.id
          }];
        });
        setIsLoading(false);
      } else if (updatedTask.status === 'failed') {
        setIsLoading(false);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => eventSource.close();
  }, [selectedTaskId]);

  const handleSendMessage = async (content: string) => {
    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content })
      });
      const { taskId } = await response.json();
      setSelectedTaskId(taskId);
      fetchTasks();
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsLoading(false);
    }
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  return (
    <div className="flex h-screen bg-[#f5f5f5] text-black font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-16 md:w-64 bg-white border-r border-black/5 flex flex-col">
        <div className="p-6 border-b border-black/5">
          <h1 className="font-bold text-xl hidden md:block">AI Agent</h1>
          <div className="w-8 h-8 bg-black rounded-lg md:hidden" />
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              activeTab === 'chat' ? 'bg-black text-white' : 'hover:bg-black/5'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="hidden md:block font-medium">Trò chuyện</span>
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              activeTab === 'tasks' ? 'bg-black text-white' : 'hover:bg-black/5'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="hidden md:block font-medium">Nhiệm vụ</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              activeTab === 'logs' ? 'bg-black text-white' : 'hover:bg-black/5'
            }`}
          >
            <Terminal className="w-5 h-5" />
            <span className="hidden md:block font-medium">Log Chi Tiết</span>
          </button>
        </nav>
        <div className="p-4 border-t border-black/5 text-[10px] text-gray-400 font-mono hidden md:block">
          Workspace: ./workspace
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden p-4 md:p-8 gap-6">
        {/* Mobile Tab View */}
        <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
          <div className={`${activeTab === 'chat' ? 'flex' : 'hidden md:flex'} flex-1 flex-col overflow-hidden`}>
            <ChatWindow 
              messages={messages} 
              onSendMessage={handleSendMessage} 
              isLoading={isLoading} 
            />
          </div>
          
          <div className={`${activeTab === 'tasks' ? 'flex' : 'hidden lg:flex'} w-full md:w-80 flex-col overflow-hidden`}>
            <TaskDashboard 
              tasks={tasks} 
              onSelectTask={(id) => {
                setSelectedTaskId(id);
                setActiveTab('logs');
              }} 
              selectedTaskId={selectedTaskId}
            />
          </div>

          <div className={`${activeTab === 'logs' ? 'flex' : 'hidden xl:flex'} flex-1 flex-col overflow-hidden`}>
            <LogViewer 
              logs={selectedTask?.logs || []} 
              taskId={selectedTaskId}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
