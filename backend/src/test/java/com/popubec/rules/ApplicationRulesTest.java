package com.popubec.rules;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ApplicationRulesTest {

    @Test
    void followsPendingToApprovedToConfirmed() {
        assertTrue(ApplicationRules.canMove("Pending", "Approved"));
        assertTrue(ApplicationRules.canMove("Approved", "Confirmed"));
        assertFalse(ApplicationRules.canMove("Pending", "Confirmed"));
    }

    @Test
    void rejectedAndCancelledAreDeadEnds() {
        assertFalse(ApplicationRules.canMove("Rejected", "Pending"));
        assertFalse(ApplicationRules.canMove("Cancelled", "Approved"));
    }

    @Test
    void anythingStillInPlayCanBeCancelled() {
        assertTrue(ApplicationRules.canMove("Pending", "Cancelled"));
        assertTrue(ApplicationRules.canMove("Approved", "Cancelled"));
        assertTrue(ApplicationRules.canMove("Confirmed", "Cancelled"));
    }

    @Test
    void knowsWhichStatusesExist() {
        assertTrue(ApplicationRules.isStatus("Approved"));
        assertFalse(ApplicationRules.isStatus("Maybe"));
    }
}
