package com.example.gymnasio.controller;

import com.example.gymnasio.entity.ChatRequest;
import com.example.gymnasio.service.HerculesChatService;
import com.example.gymnasio.entity.ChatRequest;
import com.example.gymnasio.service.HerculesChatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class HerculesChatController {

    private final HerculesChatService aiChatService;

    /**
     * Non-streaming chat - returns full response
     */
    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@RequestBody ChatRequest request) {
        // Generate conversation ID if not provided
        if (request.getConversationId() == null) {
            request.setConversationId(UUID.randomUUID().toString());
        }

        String response = aiChatService.chat(request);

        return ResponseEntity.ok(Map.of(
                "answer", response,
                "conversationId", request.getConversationId()
        ));
    }

    /**
     * Streaming chat - returns Server-Sent Events (token by token)
     */
    @PostMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> chatStream(@RequestBody ChatRequest request) {
        if (request.getConversationId() == null) {
            request.setConversationId(UUID.randomUUID().toString());
        }

        return aiChatService.chatStream(request);
    }
}