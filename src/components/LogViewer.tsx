/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { Terminal, TerminalSquare } from 'lucide-react';

interface LogViewerProps {
  logs: string[];
  taskId?: string;
}

export const LogViewer: React.FC<LogViewerProps> = ({ logs, taskId }) => {
  const logsEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [logs]);

  return (
    <div className="flex flex-col h-full bg-black rounded-2xl shadow-sm border border-white/10 overflow-hidden">
      <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
        <h2 className="font-semibold text-lg flex items-center gap-2 text-white">
          <TerminalSquare className="w-5 h-5" />
          Log Chi Tiết
        </h2>
        <span className="text-xs font-mono text-white/50">{taskId || 'No Task Selected'}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1 bg-black text-emerald-500">
        {logs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-30 space-y-2">
            <Terminal className="w-10 h-10" />
            <p className="text-sm">Chưa có log cho nhiệm vụ này.</p>
          </div>
        )}
        {logs.map((log, index) => (
          <div key={index} className="flex gap-2 group">
            <span className="text-white/20 select-none">{index + 1}</span>
            <p className="whitespace-pre-wrap break-all">{log}</p>
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};
