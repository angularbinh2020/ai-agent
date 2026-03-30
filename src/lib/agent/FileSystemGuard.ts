/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs/promises';
import path from 'path';

export class FileSystemGuard {
  private workspacePath: string;

  constructor(workspacePath: string) {
    this.workspacePath = path.resolve(workspacePath);
  }

  private resolvePath(targetPath: string): string {
    const resolved = path.resolve(this.workspacePath, targetPath);
    if (!resolved.startsWith(this.workspacePath)) {
      throw new Error(`Access denied: Path ${targetPath} is outside the workspace.`);
    }
    return resolved;
  }

  async writeFile(filePath: string, content: string): Promise<void> {
    const resolved = this.resolvePath(filePath);
    await fs.mkdir(path.dirname(resolved), { recursive: true });
    await fs.writeFile(resolved, content, 'utf-8');
  }

  async readFile(filePath: string): Promise<string> {
    const resolved = this.resolvePath(filePath);
    return await fs.readFile(resolved, 'utf-8');
  }

  async listFiles(dirPath: string = '.'): Promise<string[]> {
    const resolved = this.resolvePath(dirPath);
    return await fs.readdir(resolved);
  }

  async exists(filePath: string): Promise<boolean> {
    try {
      const resolved = this.resolvePath(filePath);
      await fs.access(resolved);
      return true;
    } catch {
      return false;
    }
  }
}
