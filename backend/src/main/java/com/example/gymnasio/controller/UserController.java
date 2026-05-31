package com.example.gymnasio.controller;

import com.example.gymnasio.dto.FeeStatusDto;
import com.example.gymnasio.dto.UserDto;
import com.example.gymnasio.entity.MonthlyFee;
import com.example.gymnasio.entity.User;
import com.example.gymnasio.service.FeeReminderService;
import com.example.gymnasio.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    private final UserService userService;
    private final FeeReminderService feeReminderService;

    // ==================== USER APIs ====================

    @PostMapping("/users")
    public ResponseEntity<User> addUser(@Valid @RequestBody UserDto userDto) {
        User user = userService.addUser(userDto);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PutMapping("/users/{id}/deactivate")
    public ResponseEntity<Map<String, String>> deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        return ResponseEntity.ok(Map.of("message", "User deactivated successfully"));
    }

    // ==================== FEE APIs ====================

    @PostMapping("/fees")
    public ResponseEntity<MonthlyFee> createFee(
            @RequestParam Long userId,
            @RequestParam BigDecimal amount,
            @RequestParam String month) { // Format: YYYY-MM

        LocalDate feeMonth = LocalDate.parse(month + "-01");
        MonthlyFee fee = feeReminderService.createFee(userId, amount, feeMonth);
        return ResponseEntity.ok(fee);
    }

    @PutMapping("/fees/{feeId}/pay")
    public ResponseEntity<MonthlyFee> markFeeAsPaid(@PathVariable Long feeId) {
        return ResponseEntity.ok(feeReminderService.markFeeAsPaid(feeId));
    }

    @GetMapping("/fees/status")
    public ResponseEntity<List<FeeStatusDto>> getAllFeeStatus() {
        return ResponseEntity.ok(feeReminderService.getAllFeeStatus());
    }

    @GetMapping("/fees/pending")
    public ResponseEntity<List<FeeStatusDto>> getPendingFees() {
        return ResponseEntity.ok(feeReminderService.getPendingFees());
    }

    @GetMapping("/fees/overdue")
    public ResponseEntity<List<FeeStatusDto>> getOverdueFees() {
        return ResponseEntity.ok(feeReminderService.getOverdueFees());
    }

    // ==================== REMINDER API ====================

    @PostMapping("/reminders/send")
    public ResponseEntity<Map<String, Object>> sendReminders() {
        List<FeeStatusDto> remindedUsers = feeReminderService.checkAndSendReminders();

        return ResponseEntity.ok(Map.of(
                "message", "Reminders processed successfully",
                "remindersSent", remindedUsers.size(),
                "remindedUsers", remindedUsers
        ));
    }
}