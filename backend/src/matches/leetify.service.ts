import { Injectable } from '@nestjs/common';

@Injectable()
export class LeetifyService {
  private readonly apiKey: string;

  constructor() {
    const raw = process.env.LEETIFY_API_KEY ?? '';
    // Nettoyer les espaces et guillemets éventuels dans le .env
    this.apiKey = raw.trim().replace(/^['"]|['"]$/g, '');
  }

  async fetchMatch(matchId: string): Promise<unknown> {
    if (!this.apiKey) {
      throw new Error('LEETIFY_API_KEY is not configured');
    }

    const url = `https://api-public.cs-prod.leetify.com/v2/matches/${matchId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        _leetify_key: this.apiKey,
      } as Record<string, string>,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Leetify API error (${response.status}): ${text}`);
    }

    return response.json();
  }
}
