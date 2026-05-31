package com.example.gymnasio.repository;

import com.example.gymnasio.entity.User;
import com.example.gymnasio.entity.MonthlyFee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MonthlyFeeRepository extends JpaRepository<MonthlyFee, Long> {

    List<MonthlyFee> findByUser(User user);

    List<MonthlyFee> findByUserId(Long userId);

    Optional<MonthlyFee> findByUserIdAndFeeMonth(Long userId, LocalDate feeMonth);

    @Query("SELECT mf FROM MonthlyFee mf WHERE mf.isPaid = false AND mf.reminderSent = false")
    List<MonthlyFee> findPendingFeesWithoutReminder();

    @Query("SELECT mf FROM MonthlyFee mf WHERE mf.isPaid = false AND mf.feeMonth < :date")
    List<MonthlyFee> findOverdueFees(@Param("date") LocalDate date);

    @Query("SELECT mf FROM MonthlyFee mf WHERE mf.isPaid = false")
    List<MonthlyFee> findAllPendingFees();
}