/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import axios from 'axios';

export interface LMStudioConfig {
  baseUrl: string;
  model: string;
}

export class LMStudioClient {
  private config: LMStudioConfig;

  constructor(config: LMStudioConfig) {
    this.config = config;
  }

  async generateChatCompletion(messages: { role: string; content: string }[]): Promise<string> {
    try {
      const response = await axios.post(`${this.config.baseUrl}/chat/completions`, {
        model: this.config.model,
        messages,
        temperature: 0.7,
        max_tokens: -1,
        stream: false,
      });

      return response.data.choices[0].message.content;
    } catch (error: any) {
      console.error('LM Studio API Error:', error.message);
      throw new Error(`Failed to connect to LM Studio at ${this.config.baseUrl}. Make sure it's running and the model is loaded.`);
    }
  }
}
