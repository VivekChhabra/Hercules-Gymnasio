package com.example.gymnasio.entity;

import lombok.Data;

@Data
public class ChatRequest {
    private String message;
    private String conversationId; // Optional: for session tracking
}