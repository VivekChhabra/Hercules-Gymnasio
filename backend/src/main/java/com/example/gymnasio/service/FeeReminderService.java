package com.example.gymnasio.service;

import com.example.gymnasio.dto.FeeStatusDto;
import com.example.gymnasio.entity.MonthlyFee;
import com.example.gymnasio.entity.User;
import com.example.gymnasio.repository.MonthlyFeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeeReminderService {

    private final MonthlyFeeRepository feeRepository;
    private final UserService userService;

    /**
     * Create a monthly fee record for a user
     */
    @Transactional
    public MonthlyFee createFee(Long userId, BigDecimal amount, LocalDate month) {
        User user = userService.getUserById(userId);

        // Normalize to first day of month
        LocalDate feeMonth = month.withDayOfMonth(1);

        // Check if fee already exists for this month
        feeRepository.findByUserIdAndFeeMonth(userId, feeMonth)
                .ifPresent(existing -> {
                    throw new RuntimeException("Fee already exists for this month");
                });

        MonthlyFee fee = MonthlyFee.builder()
                .user(user)
                .feeMonth(feeMonth)
                .amount(amount)
                .isPaid(false)
                .reminderSent(false)
                .build();

        return feeRepository.save(fee);
    }

    /**
     * Mark fee as paid
     */
    @Transactional
    public MonthlyFee markFeeAsPaid(Long feeId) {
        MonthlyFee fee = feeRepository.findById(feeId)
                .orElseThrow(() -> new RuntimeException("Fee not found"));

        fee.setIsPaid(true);
        fee.setPaidDate(LocalDateTime.now());

        log.info("Fee marked as paid for user: {}, month: {}",
                fee.getUser().getName(), fee.getFeeMonth());

        return feeRepository.save(fee);
    }

    /**
     * Check all pending fees and send reminders
     * Returns list of users who received reminders
     */
    @Transactional
    public List<FeeStatusDto> checkAndSendReminders() {
        LocalDate today = LocalDate.now();
        LocalDate firstDayOfMonth = today.withDayOfMonth(1);

        List<MonthlyFee> pendingFees = feeRepository.findAllPendingFees();

        return pendingFees.stream()
                .filter(fee -> !fee.getReminderSent()) // Only send if not already reminded
                .map(fee -> {
                    // Send reminder (in real app, integrate with email/SMS service)
                    sendReminder(fee);

                    // Mark as reminded
                    fee.setReminderSent(true);
                    fee.setReminderSentAt(LocalDateTime.now());
                    feeRepository.save(fee);

                    return mapToDto(fee);
                })
                .collect(Collectors.toList());
    }

    /**
     * Get fee status for all users
     */
    public List<FeeStatusDto> getAllFeeStatus() {
        return feeRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Get pending fees (unpaid)
     */
    public List<FeeStatusDto> getPendingFees() {
        return feeRepository.findAllPendingFees().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Get overdue fees (unpaid and past due date - 10th of month)
     */
    public List<FeeStatusDto> getOverdueFees() {
        LocalDate today = LocalDate.now();
        // Consider fees overdue after 10th of the month
        LocalDate dueDate = today.withDayOfMonth(Math.min(10, today.lengthOfMonth()));

        return feeRepository.findOverdueFees(dueDate).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Simulate sending reminder - replace with actual email/SMS integration
     */
    private void sendReminder(MonthlyFee fee) {
        User user = fee.getUser();
        log.info("🔔 REMINDER SENT to {} ({}) - Fee for {}: ${} is pending",
                user.getName(),
                user.getEmail(),
                fee.getFeeMonth(),
                fee.getAmount());

        // TODO: Integrate with:
        // - JavaMailSender for email
        // - Twilio for SMS
        // - Push notification service
    }

    private FeeStatusDto mapToDto(MonthlyFee fee) {
        User user = fee.getUser();
        LocalDate today = LocalDate.now();
        LocalDate dueDate = fee.getFeeMonth().withDayOfMonth(10);

        String status;
        if (fee.getIsPaid()) {
            status = "PAID";
        } else if (today.isAfter(dueDate)) {
            status = "OVERDUE";
        } else {
            status = "PENDING";
        }

        return FeeStatusDto.builder()
                .userId(user.getId())
                .userName(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .feeMonth(fee.getFeeMonth())
                .amount(fee.getAmount())
                .isPaid(fee.getIsPaid())
                .reminderSent(fee.getReminderSent())
                .status(status)
                .build();
    }
}
