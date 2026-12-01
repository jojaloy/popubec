package com.popubec.service;

import com.popubec.entity.Application;
import com.popubec.entity.PopUpEvent;
import com.popubec.entity.Tent;
import com.popubec.entity.User;
import com.popubec.exception.ApiException;
import com.popubec.repository.ApplicationRepository;
import com.popubec.repository.EventRepository;
import com.popubec.rules.ApplicationRules;
import com.popubec.rules.TentRules;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {

    private static final int MAX_SUMMARY = 300;
    private static final int MAX_PRODUCTS = 200;

    private final ApplicationRepository applications;
    private final EventRepository events;

    public ApplicationService(ApplicationRepository applications, EventRepository events) {
        this.applications = applications;
        this.events = events;
    }

    /**
     * Organizers get everything. A tenant gets their own applications in full. Everyone
     * (including visitors) also gets the Approved / Confirmed ones with private details
     * removed, because the public tent map needs to know which tents are taken.
     */
    public List<Application> list(User viewer) {
        if (viewer != null && User.ADMIN.equals(viewer.getRole())) {
            return applications.findAllByOrderBySubmittedAtDesc();
        }
        Long ownTenantId = viewer == null ? null : viewer.getTenantId();
        List<Application> visible = new ArrayList<>();
        if (ownTenantId != null) visible.addAll(applications.findByTenantId(ownTenantId));
        for (Application held : applications.findByStatusIn(ApplicationRules.HOLDING)) {
            if (!held.getTenantId().equals(ownTenantId)) visible.add(held.publicCopy());
        }
        return visible;
    }

    /** A Pending application never holds a tent; it only records a preference. */
    @Transactional
    public Application submit(User tenantUser, Application draft) {
        if (tenantUser.getTenantId() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Set up your business profile first.");
        }
        validate(draft);

        PopUpEvent event = events.findByIdForUpdate(draft.getEventId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));
        if (!PopUpEvent.PUBLISHED.equals(event.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This event is not accepting applications.");
        }
        if (applications.existsByTenantIdAndEventIdAndStatusIn(
                tenantUser.getTenantId(), event.getId(), ApplicationRules.ACTIVE)) {
            throw new ApiException(
                HttpStatus.CONFLICT, "You already have an active application for this event.");
        }

        List<Tent> tents = TentRules.build(event, applications.findByEventId(event.getId()));
        if (tents.stream().noneMatch(t -> Tent.AVAILABLE.equals(t.getStatus()))) {
            throw new ApiException(HttpStatus.CONFLICT, "This event is full. All tents are reserved.");
        }
        String preferred = blank(draft.getPreferredTentId()) ? null : draft.getPreferredTentId();
        if (preferred != null && tents.stream()
                .noneMatch(t -> t.getId().equals(preferred) && Tent.AVAILABLE.equals(t.getStatus()))) {
            throw new ApiException(HttpStatus.CONFLICT, "That tent is no longer available. Pick another.");
        }

        Application application = new Application();
        application.setTenantId(tenantUser.getTenantId());
        application.setEventId(event.getId());
        application.setPreferredTentId(preferred);
        application.setContactPerson(draft.getContactPerson().trim());
        application.setContactNumber(draft.getContactNumber().trim());
        application.setEmail(draft.getEmail().trim());
        application.setBusinessSummary(draft.getBusinessSummary().trim());
        application.setProductsOffered(draft.getProductsOffered().trim());
        application.setRemarks("");
        application.setStatus(Application.PENDING);
        application.setSubmittedAt(Instant.now());
        return applications.save(application);
    }

    /**
     * Move an application to a new status. Approving needs a free tent (tentId); rejecting
     * needs remarks. Approved and Confirmed applications hold their tent, every other status
     * releases it. Only organizers approve or reject; the owning tenant confirms or cancels.
     */
    @Transactional
    public Application changeStatus(User actor, Long id, String to, String tentId, String remarks) {
        Application application = applications.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Application not found."));
        if (to == null || !ApplicationRules.isStatus(to)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown status.");
        }
        boolean isAdmin = User.ADMIN.equals(actor.getRole());
        boolean isOwner = application.getTenantId().equals(actor.getTenantId());
        boolean organizerOnly = Application.APPROVED.equals(to) || Application.REJECTED.equals(to);
        if (organizerOnly ? !isAdmin : !(isAdmin || isOwner)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have access to this.");
        }

        PopUpEvent event = events.findByIdForUpdate(application.getEventId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));
        if (!ApplicationRules.canMove(application.getStatus(), to)) {
            throw new ApiException(HttpStatus.CONFLICT, "A " + application.getStatus().toLowerCase()
                + " application cannot be " + to.toLowerCase() + ".");
        }

        String note = remarks == null ? "" : remarks.trim();
        if (Application.REJECTED.equals(to) && note.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Add a short reason so the tenant knows why.");
        }

        if (Application.APPROVED.equals(to)) {
            List<Tent> tents = TentRules.build(event, applications.findByEventId(event.getId()));
            if (tents.stream().noneMatch(t -> Tent.AVAILABLE.equals(t.getStatus()))) {
                throw new ApiException(HttpStatus.CONFLICT,
                    "No tents are available for this event, so it cannot be approved.");
            }
            Tent tent = tents.stream().filter(t -> t.getId().equals(tentId)).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Choose a tent for this application."));
            if (!Tent.AVAILABLE.equals(tent.getStatus())) {
                throw new ApiException(HttpStatus.CONFLICT, "Tent " + tent.getId() + " is already reserved.");
            }
            application.setTentId(tent.getId());
        }

        if (!note.isEmpty()) application.setRemarks(note);
        if (Application.APPROVED.equals(to) || Application.REJECTED.equals(to)) {
            application.setReviewedAt(Instant.now());
        }
        application.setStatus(to);
        return applications.save(application);
    }

    private void validate(Application draft) {
        Map<String, String> errors = new LinkedHashMap<>();
        if (draft.getEventId() == null) errors.put("eventId", "Choose an event.");
        if (blank(draft.getContactPerson())) errors.put("contactPerson", "Contact person is required.");
        if (blank(draft.getContactNumber()) || !draft.getContactNumber().trim().matches("^[\\d+()\\-\\s]{7,20}$")) {
            errors.put("contactNumber", "Enter a valid phone number.");
        }
        if (blank(draft.getEmail()) || !draft.getEmail().trim().matches("^\\S+@\\S+\\.\\S+$")) {
            errors.put("email", "Enter a valid email.");
        }
        if (blank(draft.getBusinessSummary())) {
            errors.put("businessSummary", "Tell us about your business.");
        } else if (draft.getBusinessSummary().length() > MAX_SUMMARY) {
            errors.put("businessSummary", "Keep it under " + MAX_SUMMARY + " characters.");
        }
        if (blank(draft.getProductsOffered())) {
            errors.put("productsOffered", "List what you plan to sell.");
        } else if (draft.getProductsOffered().length() > MAX_PRODUCTS) {
            errors.put("productsOffered", "Keep it under " + MAX_PRODUCTS + " characters.");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors.values().iterator().next(), errors);
        }
    }

    private static boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
