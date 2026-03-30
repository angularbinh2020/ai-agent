/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LMStudioClient } from './LMStudioClient.ts';
import { FileSystemGuard } from './FileSystemGuard.ts';

export class CodeGenerator {
  private lmStudio: LMStudioClient;
  private fsGuard: FileSystemGuard;

  constructor(lmStudio: LMStudioClient, fsGuard: FileSystemGuard) {
    this.lmStudio = lmStudio;
    this.fsGuard = fsGuard;
  }

  async generateProject(prompt: string, taskId: string, onProgress: (progress: number, log: string) => void): Promise<void> {
    onProgress(10, `Analyzing request: "${prompt}"...`);
    
    const systemPrompt = `
      You are an expert software engineer. Your task is to generate a complete project structure based on the user's request.
      Respond ONLY with a JSON object in the following format:
      {
        "files": [
          {
            "path": "relative/path/to/file.ext",
            "content": "full file content"
          }
        ]
      }
      Do not include any other text or markdown formatting outside the JSON block.
    `;

    const userPrompt = `Generate a project for: ${prompt}`;

    onProgress(30, 'Generating code structure with LM Studio...');
    
    const response = await this.lmStudio.generateChatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]);

    try {
      // Clean up response if needed (remove markdown code blocks)
      const cleanedResponse = response.replace(/```json/g, '').replace(/```/g, '').trim();
      const projectData = JSON.parse(cleanedResponse);

      if (!projectData.files || !Array.isArray(projectData.files)) {
        throw new Error('Invalid project structure generated.');
      }

      const totalFiles = projectData.files.length;
      onProgress(50, `Found ${totalFiles} files to create.`);

      for (let i = 0; i < totalFiles; i++) {
        const file = projectData.files[i];
        const progress = 50 + Math.floor(((i + 1) / totalFiles) * 40);
        onProgress(progress, `Creating file: ${file.path}`);
        await this.fsGuard.writeFile(file.path, file.content);
      }

      onProgress(100, 'Project generation complete.');
    } catch (error: any) {
      console.error('Code Generation Error:', error.message);
      throw new Error(`Failed to parse or write generated code: ${error.message}`);
    }
  }
}
