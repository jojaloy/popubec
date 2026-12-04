package com.popubec.service;

import com.popubec.entity.Application;
import com.popubec.entity.PopUpEvent;
import com.popubec.entity.Tent;
import com.popubec.exception.ApiException;
import com.popubec.repository.ApplicationRepository;
import com.popubec.repository.EventRepository;
import com.popubec.rules.ImageRules;
import com.popubec.rules.TentRules;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EventService {

    public static final int MAX_TENTS = 200;
    private static final List<String> STATUSES = List.of("Draft", "Published", "Cancelled", "Completed");

    private final EventRepository events;
    private final ApplicationRepository applications;

    public EventService(EventRepository events, ApplicationRepository applications) {
        this.events = events;
        this.applications = applications;
    }

    /** Organizers see every event. Everyone else sees all but drafts. */
    public List<PopUpEvent> list(boolean isAdmin) {
        List<PopUpEvent> found = isAdmin
            ? events.findAllByOrderByIdAsc()
            : events.findByStatusNotOrderByIdAsc(PopUpEvent.DRAFT);
        found.forEach(this::fillTents);
        return found;
    }

    public PopUpEvent get(Long id, boolean isAdmin) {
        PopUpEvent event = find(id);
        if (!isAdmin && PopUpEvent.DRAFT.equals(event.getStatus())) throw notFound();
        return fillTents(event);
    }

    public List<Tent> tentsOf(Long id, boolean isAdmin) {
        return get(id, isAdmin).getTents();
    }

    /** Create (id null) or update an event. Unknown details are stored as "To Be Confirmed". */
    @Transactional
    public PopUpEvent save(Long id, PopUpEvent draft) {
        List<Application> existing = id == null ? List.of() : applications.findByEventId(id);
        Map<String, String> errors = validate(draft, existing);
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors.values().iterator().next(), errors);
        }

        PopUpEvent event = id == null ? new PopUpEvent() : find(id);
        event.setName(draft.getName().trim());
        event.setDate(blankTo(draft.getDate(), PopUpEvent.TO_BE_CONFIRMED));
        event.setStartTime(blankTo(draft.getStartTime(), ""));
        event.setEndTime(blankTo(draft.getEndTime(), ""));
        event.setVenue(blankTo(draft.getVenue(), PopUpEvent.TO_BE_CONFIRMED));
        event.setDescription(blankTo(draft.getDescription(), ""));
        event.setTotalTents(draft.getTotalTents());
        event.setStatus(blankTo(draft.getStatus(), PopUpEvent.DRAFT));
        event.setImage(ImageRules.clean(draft.getImage(), "image"));
        return fillTents(events.save(event));
    }

    /** An event with application history cannot be deleted; cancel it instead. */
    @Transactional
    public void delete(Long id) {
        PopUpEvent event = find(id);
        if (applications.existsByEventId(id)) {
            throw new ApiException(
                HttpStatus.CONFLICT, "This event has applications. Cancel it instead of deleting it.");
        }
        events.delete(event);
    }

    private Map<String, String> validate(PopUpEvent draft, List<Application> existing) {
        Map<String, String> errors = new LinkedHashMap<>();
        if (draft.getName() == null || draft.getName().isBlank()) {
            errors.put("name", "Event name is required.");
        }
        int total = draft.getTotalTents();
        int held = TentRules.highestHeld(existing);
        if (total < 1 || total > MAX_TENTS) {
            errors.put("totalTents", "Enter a whole number from 1 to " + MAX_TENTS + ".");
        } else if (total < held) {
            errors.put("totalTents", "Tent " + TentRules.label(held)
                + " is already reserved, so use at least " + held + " tents.");
        }
        String start = blankTo(draft.getStartTime(), "");
        String end = blankTo(draft.getEndTime(), "");
        if (!start.isEmpty() && !end.isEmpty() && end.compareTo(start) <= 0) {
            errors.put("endTime", "End time must be after the start time.");
        }
        if (draft.getStatus() != null && !STATUSES.contains(draft.getStatus())) {
            errors.put("status", "Status must be one of " + String.join(", ", STATUSES) + ".");
        }
        return errors;
    }

    private PopUpEvent fillTents(PopUpEvent event) {
        List<Application> held = applications.findByEventId(event.getId());
        event.setTents(TentRules.build(event, held));
        return event;
    }

    private PopUpEvent find(Long id) {
        return events.findById(id).orElseThrow(EventService::notFound);
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Event not found.");
    }

    private static String blankTo(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }
}
