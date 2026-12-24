package io.github.foxicall.speakup;

import java.time.Instant;
import org.junit.Test;

import static org.junit.Assert.*;

public final class SubscriptionTest {
    @Test public void supportedProductsOnly() {
        assertEquals(Subscription.MONTH, Subscription.fromProduct("speakup_monthly"));
        assertEquals(Subscription.YEAR, Subscription.fromProduct("speakup_yearly"));
        assertNull(Subscription.fromProduct("speakup"));
        assertNull(Subscription.fromPlan("monthly-trial"));
    }

    @Test public void offersMustMatchTheQuotedIntervalAndBeRecurring() {
        assertTrue(Subscription.MONTH.matches("monthly", "P1M", 4990000, true));
        assertTrue(Subscription.YEAR.matches("yearly", "P1Y", 39990000, true));
        assertFalse(Subscription.YEAR.matches("monthly", "P1Y", 39990000, true));
        assertFalse(Subscription.MONTH.matches("monthly", "P1W", 4990000, true));
        assertFalse(Subscription.MONTH.matches("monthly", "P1M", 0, true));
        assertFalse(Subscription.MONTH.matches("monthly", "P1M", 4990000, false));
    }

    @Test public void preflightRequiresExactEnvironmentAndPackage() {
        assertTrue(Subscription.trustedBackend("test", "test", "app", 204, "app"));
        assertTrue(Subscription.trustedBackend("live", "live", "app", 204, "app"));
        assertFalse(Subscription.trustedBackend("test", "live", "app", 204, "app"));
        assertFalse(Subscription.trustedBackend("live", "test", "app", 204, "app"));
        assertFalse(Subscription.trustedBackend("off", "off", "app", 204, "app"));
        assertFalse(Subscription.trustedBackend("live", "live", "other", 204, "app"));
        assertFalse(Subscription.trustedBackend("live", "live", "app", 503, "app"));
    }

    @Test public void failsClosedOnPausedExpiredOrInvalidSubscriptions() {
        Instant now = Instant.parse("2026-12-24T01:00:00Z");
        String future = now.plusSeconds(3600).toString();
        assertTrue(Subscription.entitled(true, future, now));
        assertFalse(Subscription.entitled(false, future, now));
        assertFalse(Subscription.entitled(true, now.toString(), now));
        assertFalse(Subscription.entitled(true, now.minusSeconds(1).toString(), now));
        assertFalse(Subscription.entitled(true, "", now));
        assertFalse(Subscription.entitled(true, null, now));
    }
}
