package io.github.foxicall.speakup;

import java.time.Instant;
import java.time.format.DateTimeParseException;

/** IDs and periods must also match the two base plans in Play Console. */
enum Subscription {
    MONTH("monthly", "P1M"), YEAR("yearly", "P1Y");

    final String plan;
    final String product;
    final String period;

    Subscription(String plan, String period) {
        this.plan = plan;
        this.product = "speakup_" + plan;
        this.period = period;
    }

    static Subscription fromPlan(String plan) {
        for (Subscription item : values()) if (item.plan.equals(plan)) return item;
        return null;
    }

    static Subscription fromProduct(String product) {
        for (Subscription item : values()) if (item.product.equals(product)) return item;
        return null;
    }

    boolean matches(String basePlan, String duration, long amount, boolean recurring) {
        return plan.equals(basePlan) && period.equals(duration) && amount > 0 && recurring;
    }

    static boolean trustedBackend(String expectedMode, String mode, String appId, int response, String packageName) {
        return response == 204 && ("test".equals(mode) || "live".equals(mode))
            && mode.equals(expectedMode) && packageName.equals(appId);
    }

    static boolean entitled(boolean serverGrant, String expiry, Instant now) {
        try {
            return serverGrant && expiry != null && Instant.parse(expiry).isAfter(now);
        } catch (DateTimeParseException invalid) {
            return false;
        }
    }
}
