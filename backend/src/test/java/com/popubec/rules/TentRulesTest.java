package com.popubec.rules;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.popubec.entity.Application;
import com.popubec.entity.PopUpEvent;
import com.popubec.entity.Tent;
import java.util.List;
import org.junit.jupiter.api.Test;

class TentRulesTest {

    private static PopUpEvent event(long id, int totalTents) {
        PopUpEvent event = new PopUpEvent();
        event.setId(id);
        event.setTotalTents(totalTents);
        return event;
    }

    private static Application application(long eventId, String tentId, String status) {
        Application application = new Application();
        application.setEventId(eventId);
        application.setTenantId(7L);
        application.setTentId(tentId);
        application.setStatus(status);
        return application;
    }

    private static long reserved(List<Tent> tents) {
        return tents.stream().filter(t -> Tent.RESERVED.equals(t.getStatus())).count();
    }

    @Test
    void buildsOneTentPerTotalTentWithNoApplications() {
        List<Tent> tents = TentRules.build(event(1, 3), List.of());
        assertEquals(3, tents.size());
        assertEquals("T1", tents.get(0).getId());
        assertEquals(0, reserved(tents));
    }

    @Test
    void onlyApprovedAndConfirmedApplicationsHoldTents() {
        List<Application> applications = List.of(
            application(1, "T1", Application.APPROVED),
            application(1, "T2", Application.CONFIRMED),
            application(1, null, Application.PENDING),
            application(1, "T3", Application.CANCELLED));
        assertEquals(2, reserved(TentRules.build(event(1, 4), applications)));
    }

    @Test
    void ignoresApplicationsOfOtherEvents() {
        List<Application> applications = List.of(application(2, "T1", Application.APPROVED));
        assertEquals(0, reserved(TentRules.build(event(1, 4), applications)));
    }

    @Test
    void highestHeldIsTheSmallestSafeSize() {
        List<Application> applications = List.of(
            application(1, "T2", Application.APPROVED),
            application(1, "T9", Application.CONFIRMED),
            application(1, "T12", Application.REJECTED));
        assertEquals(9, TentRules.highestHeld(applications));
        assertEquals(0, TentRules.highestHeld(List.of()));
    }
}
