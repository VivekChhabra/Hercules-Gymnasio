import { Component, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService, ChatRequest } from '../../services/ai.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h2>🤖 AI Assistant</h2>
        <label class="stream-toggle">
          <input type="checkbox" [(ngModel)]="isStreaming">
          <span>Stream Response</span>
        </label>
      </div>

      <div class="messages" #messagesContainer>
        @for (msg of messages(); track $index) {
          <div class="message" [class.user]="msg.role === 'user'" [class.assistant]="msg.role === 'assistant'">
            <div class="avatar">{{ msg.role === 'user' ? '👤' : '🤖' }}</div>
            <div class="bubble">
              <div class="text">{{ msg.content }}</div>
              @if (msg.isStreaming) {
                <span class="cursor">▌</span>
              }
            </div>
          </div>
        }
      </div>

      <div class="input-area">
        <input
          type="text"
          [(ngModel)]="userInput"
          (keyup.enter)="sendMessage()"
          placeholder="Ask me anything..."
          [disabled]="isLoading()"
        />
        <button (click)="sendMessage()" [disabled]="isLoading() || !userInput.trim()">
          {{ isLoading() ? '...' : '➤' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #0f172a;
      color: #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
    }
    .chat-header {
      padding: 1rem 1.5rem;
      background: #1e293b;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #334155;
    }
    .chat-header h2 { margin: 0; font-size: 1.25rem; color: #60a5fa; }
    .stream-toggle {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: #94a3b8;
      cursor: pointer;
    }
    .stream-toggle input { accent-color: #60a5fa; }
    .messages {
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .message {
      display: flex;
      gap: 0.75rem;
      max-width: 85%;
      animation: fadeIn 0.3s ease;
    }
    .message.user { align-self: flex-end; flex-direction: row-reverse; }
    .message.assistant { align-self: flex-start; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #1e293b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;
      border: 2px solid #334155;
    }
    .bubble {
      background: #1e293b;
      padding: 0.875rem 1.25rem;
      border-radius: 16px;
      border-bottom-left-radius: 4px;
      line-height: 1.6;
      font-size: 0.9375rem;
      white-space: pre-wrap;
    }
    .message.user .bubble {
      background: #2563eb;
      border-bottom-left-radius: 16px;
      border-bottom-right-radius: 4px;
    }
    .cursor {
      animation: blink 1s infinite;
      color: #60a5fa;
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0; }
    }
    .input-area {
      padding: 1rem 1.5rem;
      display: flex;
      gap: 0.75rem;
      background: #1e293b;
      border-top: 1px solid #334155;
    }
    input {
      flex: 1;
      padding: 0.875rem 1.25rem;
      border: 1px solid #334155;
      border-radius: 12px;
      background: #0f172a;
      color: #e2e8f0;
      font-size: 0.9375rem;
      outline: none;
      transition: border-color 0.2s;
    }
    input:focus { border-color: #60a5fa; }
    input::placeholder { color: #64748b; }
    input:disabled { opacity: 0.6; }
    button {
      padding: 0.875rem 1.5rem;
      border: none;
      border-radius: 12px;
      background: #2563eb;
      color: white;
      cursor: pointer;
      font-size: 1rem;
      transition: background 0.2s;
    }
    button:hover:not(:disabled) { background: #1d4ed8; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class ChatComponent {
  messages = signal<ChatMessage[]>([]);
  userInput = '';
  isLoading = signal(false);
  isStreaming = true;
  conversationId = crypto.randomUUID();

  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  constructor(private aiService: AiService) {}

  sendMessage() {
    const message = this.userInput.trim();
    if (!message || this.isLoading()) return;

    this.messages.update(msgs => [...msgs, { role: 'user', content: message }]);
    this.userInput = '';
    this.isLoading.set(true);

    this.messages.update(msgs => [...msgs, { role: 'assistant', content: '', isStreaming: true }]);

    const request: ChatRequest = {
      message,
      conversationId: this.conversationId
    };

    if (this.isStreaming) {
      let fullResponse = '';
      this.aiService.chatStream(request).subscribe({
        next: (chunk: any) => {
          fullResponse += chunk;
          this.updateLastMessage(fullResponse, true);
          this.scrollToBottom();
        },
        complete: () => {
          this.updateLastMessage(fullResponse, false);
          this.isLoading.set(false);
        },
        error: (err: any) => this.handleError(err)
      });
    } else {
      this.aiService.chat(request).subscribe({
        next: (response: any) => {
          this.updateLastMessage(response.answer, false);
          this.isLoading.set(false);
          this.scrollToBottom();
        },
        error: (err: any) => this.handleError(err)
      });
    }
  }

  private updateLastMessage(content: string, streaming: boolean) {
    this.messages.update(msgs => {
      const newMsgs = [...msgs];
      newMsgs[newMsgs.length - 1] = { role: 'assistant', content, isStreaming: streaming };
      return newMsgs;
    });
  }

  private handleError(err: any) {
    console.error('AI Error:', err);
    this.updateLastMessage('❌ Sorry, something went wrong. Please try again.', false);
    this.isLoading.set(false);
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 50);
  }
}
