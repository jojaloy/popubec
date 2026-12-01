package com.popubec.rules;

import com.popubec.entity.Application;
import java.util.List;
import java.util.Map;

/** Which application statuses exist, which move to which, and which ones hold a tent. */
public final class ApplicationRules {

    /** Statuses that hold a tent. */
    public static final List<String> HOLDING = List.of(Application.APPROVED, Application.CONFIRMED);

    /** Statuses that are still in play (a tenant may not have two of these for one event). */
    public static final List<String> ACTIVE =
        List.of(Application.PENDING, Application.APPROVED, Application.CONFIRMED);

    private static final Map<String, List<String>> TRANSITIONS = Map.of(
        Application.PENDING, List.of(Application.APPROVED, Application.REJECTED, Application.CANCELLED),
        Application.APPROVED, List.of(Application.CONFIRMED, Application.CANCELLED),
        Application.CONFIRMED, List.of(Application.CANCELLED),
        Application.REJECTED, List.of(),
        Application.CANCELLED, List.of());

    private ApplicationRules() {}

    public static boolean isStatus(String status) {
        return TRANSITIONS.containsKey(status);
    }

    public static boolean canMove(String from, String to) {
        return TRANSITIONS.getOrDefault(from, List.of()).contains(to);
    }
}
