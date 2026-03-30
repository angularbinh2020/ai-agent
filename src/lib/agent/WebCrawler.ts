/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import axios from 'axios';
import * as cheerio from 'cheerio';

export class WebCrawler {
  async crawl(url: string): Promise<string> {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      });

      const $ = cheerio.load(response.data);
      
      // Remove script and style elements
      $('script, style').remove();

      // Extract text content
      const text = $('body').text().replace(/\s+/g, ' ').trim();
      
      return text.substring(0, 5000); // Limit context size
    } catch (error: any) {
      console.error(`Failed to crawl ${url}:`, error.message);
      throw new Error(`Could not crawl ${url}. Check the URL and your connection.`);
    }
  }

  async search(query: string): Promise<string[]> {
    // Simple mock search for now, as real search requires an API key or complex scraping
    // In a real app, you'd use Google Search API or similar
    return [`https://www.google.com/search?q=${encodeURIComponent(query)}`];
  }
}
