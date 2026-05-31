import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatRequest {
  message: string;
  conversationId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private apiUrl = '/api/ai';

  constructor(private http: HttpClient) {}

  chat(request: ChatRequest): Observable<{ answer: string; conversationId: string }> {
    return this.http.post<{ answer: string; conversationId: string }>(
      `${this.apiUrl}/chat`,
      request
    );
  }

  chatStream(request: ChatRequest): Observable<string> {
    return new Observable<string>(observer => {
      const controller = new AbortController();

      fetch(`${this.apiUrl}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal
      }).then(async response => {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        while (reader) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });

          // Parse SSE format: extract content after "data:" and handle "data: [DONE]"
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data:')) {
              const data = line.slice(5).trim();

              // Skip SSE control messages
              if (data === '[DONE]' || data === '') continue;

              try {
                // Try parsing as JSON (Ollama returns JSON chunks)
                const json = JSON.parse(data);
                if (json.message?.content) {
                  observer.next(json.message.content + ' ');
                } else if (json.response) {
                  observer.next(json.message.content + ' ');
                }
              } catch {
                // If not JSON, send raw text
                observer.next(data + ' ');
              }
            }
          }
        }
        observer.complete();
      }).catch(err => observer.error(err));

      return () => controller.abort();
    });
  }
}
