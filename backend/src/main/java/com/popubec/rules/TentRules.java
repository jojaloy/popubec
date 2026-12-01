package com.popubec.rules;

import com.popubec.entity.Application;
import com.popubec.entity.PopUpEvent;
import com.popubec.entity.Tent;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Tent availability. Tents are never stored; they are derived from an event's
 * totalTents and its applications, so the numbers cannot drift apart:
 * available tents = total tents - tents held by Approved / Confirmed applications.
 */
public final class TentRules {

    private TentRules() {}

    public static String label(int number) {
        return "T" + number;
    }

    private static boolean holds(Application application) {
        return application.getTentId() != null
            && ApplicationRules.HOLDING.contains(application.getStatus());
    }

    /** Every tent of the event, in order, marked Available or Reserved. */
    public static List<Tent> build(PopUpEvent event, Collection<Application> applications) {
        Map<String, Application> held = new HashMap<>();
        for (Application application : applications) {
            if (event.getId().equals(application.getEventId()) && holds(application)) {
                held.put(application.getTentId(), application);
            }
        }
        List<Tent> tents = new ArrayList<>();
        for (int number = 1; number <= event.getTotalTents(); number++) {
            String id = label(number);
            Application holder = held.get(id);
            tents.add(new Tent(
                id,
                number,
                holder == null ? Tent.AVAILABLE : Tent.RESERVED,
                holder == null ? null : holder.getTenantId()));
        }
        return tents;
    }

    /** The smallest totalTents an event can be resized to without dropping a held tent. */
    public static int highestHeld(Collection<Application> applications) {
        int highest = 0;
        for (Application application : applications) {
            if (holds(application)) {
                highest = Math.max(highest, Integer.parseInt(application.getTentId().substring(1)));
            }
        }
        return highest;
    }
}
