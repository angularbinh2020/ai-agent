/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LMStudioClient } from './LMStudioClient.ts';
import { TaskManager } from './TaskManager.ts';
import { FileSystemGuard } from './FileSystemGuard.ts';
import { WebCrawler } from './WebCrawler.ts';
import { CodeGenerator } from './CodeGenerator.ts';

export class AgentOrchestrator {
  private lmStudio: LMStudioClient;
  private taskManager: TaskManager;
  private fsGuard: FileSystemGuard;
  private webCrawler: WebCrawler;
  private codeGenerator: CodeGenerator;

  constructor(
    lmStudio: LMStudioClient,
    taskManager: TaskManager,
    fsGuard: FileSystemGuard,
    webCrawler: WebCrawler,
    codeGenerator: CodeGenerator
  ) {
    this.lmStudio = lmStudio;
    this.taskManager = taskManager;
    this.fsGuard = fsGuard;
    this.webCrawler = webCrawler;
    this.codeGenerator = codeGenerator;
  }

  async processTask(taskId: string, userRequest: string) {
    try {
      this.taskManager.updateTaskStatus(taskId, 'in-progress', 10);
      this.taskManager.log(taskId, `Starting task processing for: "${userRequest}"`);

      // 1. Analyze intent (simple for now, can use LLM)
      const isCodeRequest = userRequest.toLowerCase().includes('tạo project') || 
                           userRequest.toLowerCase().includes('create project') ||
                           userRequest.toLowerCase().includes('xây dựng dự án') ||
                           userRequest.toLowerCase().includes('generate code');

      const isSearchRequest = userRequest.toLowerCase().includes('tìm kiếm') ||
                             userRequest.toLowerCase().includes('search') ||
                             userRequest.toLowerCase().includes('crawl') ||
                             userRequest.toLowerCase().includes('tra cứu');

      let context = '';

      if (isSearchRequest) {
        this.taskManager.log(taskId, 'Search intent detected. Searching web...');
        const searchUrls = await this.webCrawler.search(userRequest);
        this.taskManager.log(taskId, `Found ${searchUrls.length} search results. Crawling first result...`);
        
        const crawlResult = await this.webCrawler.crawl(searchUrls[0]);
        context = `Web Context: ${crawlResult}\n\n`;
        this.taskManager.log(taskId, 'Web crawling complete.');
      }

      if (isCodeRequest) {
        this.taskManager.log(taskId, 'Code generation intent detected. Starting CodeGenerator...');
        await this.codeGenerator.generateProject(userRequest, taskId, (progress, log) => {
          this.taskManager.updateTaskStatus(taskId, 'in-progress', progress);
          this.taskManager.log(taskId, log);
        });
        
        this.taskManager.updateTaskStatus(taskId, 'done', 100, { message: 'Project generated successfully in workspace.' });
      } else {
        // General Chat
        this.taskManager.log(taskId, 'General chat intent detected. Generating response...');
        const response = await this.lmStudio.generateChatCompletion([
          { role: 'system', content: 'You are a helpful AI assistant. Use the provided context to answer the user request.' },
          { role: 'user', content: `${context}User Request: ${userRequest}` }
        ]);

        this.taskManager.updateTaskStatus(taskId, 'done', 100, { response });
        this.taskManager.log(taskId, 'Response generated successfully.');
      }

    } catch (error: any) {
      console.error(`Task ${taskId} failed:`, error.message);
      this.taskManager.updateTaskStatus(taskId, 'failed', 0);
      this.taskManager.log(taskId, `Error: ${error.message}`);
    }
  }
}
