package com.example.gymnasio.service;

import com.example.gymnasio.entity.ChatRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Slf4j
@Service
@RequiredArgsConstructor
public class HerculesChatService {

    private final ChatClient chatClient;

    /**
     * Non-streaming chat response
     */
    public String chat(ChatRequest request) {
        String sessionId = request.getConversationId() != null
                ? request.getConversationId()
                : "default";

        log.info("Processing chat request for session: {}", sessionId);

        return chatClient.prompt()
                .user(request.getMessage())
                .advisors(advisor -> advisor
                        .param(ChatMemory.CONVERSATION_ID, sessionId))
                .call()
                .content();
    }

    /**
     * Streaming chat response (token by token)
     */
    public Flux<String> chatStream(ChatRequest request) {
        String sessionId = request.getConversationId() != null
                ? request.getConversationId()
                : "default";

        log.info("Processing streaming chat for session: {}", sessionId);

        return chatClient.prompt()
                .user(request.getMessage())
                .advisors(advisor -> advisor
                        .param(ChatMemory.CONVERSATION_ID, sessionId))
                .stream()
                .content();
    }
}