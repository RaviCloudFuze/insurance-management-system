package com.ravi.ims.policy;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Period;

@Component
public class PremiumCalculator {

    public BigDecimal calculate(PolicyType type, BigDecimal coverageAmount, LocalDate dob) {
        if (coverageAmount == null) {
            throw new IllegalArgumentException("coverageAmount is required");
        }
        BigDecimal baseRate = switch (type) {
            case HEALTH  -> new BigDecimal("0.012");
            case VEHICLE -> new BigDecimal("0.030");
            case LIFE    -> new BigDecimal("0.008");
        };

        BigDecimal ageFactor = ageFactor(type, dob);
        return coverageAmount.multiply(baseRate).multiply(ageFactor).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal ageFactor(PolicyType type, LocalDate dob) {
        if (dob == null || type == PolicyType.VEHICLE) {
            return BigDecimal.ONE;
        }
        int age = Period.between(dob, LocalDate.now()).getYears();
        if (age < 25)  return new BigDecimal("0.95");
        if (age < 40)  return BigDecimal.ONE;
        if (age < 55)  return new BigDecimal("1.15");
        if (age < 70)  return new BigDecimal("1.35");
        return new BigDecimal("1.60");
    }
}
