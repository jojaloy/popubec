package com.popubec.service;

import com.popubec.entity.Tenant;
import com.popubec.entity.User;
import com.popubec.exception.ApiException;
import com.popubec.repository.TenantRepository;
import com.popubec.repository.UserRepository;
import com.popubec.rules.ImageRules;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TenantService {

    private static final int MAX_DESCRIPTION = 200;

    private final TenantRepository tenants;
    private final UserRepository users;

    public TenantService(TenantRepository tenants, UserRepository users) {
        this.tenants = tenants;
        this.users = users;
    }

    /** Organizers see every tenant. Everyone else sees active tenants, plus their own. */
    public List<Tenant> list(User viewer) {
        if (viewer != null && User.ADMIN.equals(viewer.getRole())) return tenants.findAll();
        List<Tenant> visible = new ArrayList<>(tenants.findByActiveTrue());
        Long own = viewer == null ? null : viewer.getTenantId();
        if (own != null && visible.stream().noneMatch(t -> t.getId().equals(own))) {
            tenants.findById(own).ifPresent(visible::add);
        }
        return visible;
    }

    /** Create or update the signed-in tenant's business profile and link it to their account. */
    @Transactional
    public Map<String, Object> saveOwnProfile(User owner, Tenant draft) {
        Map<String, String> errors = new LinkedHashMap<>();
        if (draft.getName() == null || draft.getName().isBlank()) errors.put("name", "Business name is required.");
        if (draft.getCategory() == null || draft.getCategory().isBlank()) errors.put("category", "Pick a category.");
        if (draft.getDescription() != null && draft.getDescription().length() > MAX_DESCRIPTION) {
            errors.put("description", "Keep it under " + MAX_DESCRIPTION + " characters.");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, errors.values().iterator().next(), errors);
        }

        Tenant tenant = owner.getTenantId() == null
            ? new Tenant()
            : tenants.findById(owner.getTenantId()).orElseGet(Tenant::new);
        tenant.setName(draft.getName().trim());
        tenant.setCategory(draft.getCategory().trim());
        tenant.setDescription(draft.getDescription() == null ? "" : draft.getDescription().trim());
        tenant.setContact(draft.getContact() == null ? "" : draft.getContact().trim());
        tenant.setImage(ImageRules.clean(draft.getImage(), "image"));
        Tenant saved = tenants.save(tenant);

        owner.setTenantId(saved.getId());
        owner.setName(saved.getName());
        // A business owner's profile picture is the business picture.
        owner.setAvatar(saved.getImage());
        users.save(owner);
        return Map.of("tenant", saved, "user", owner);
    }

    /** Deactivated tenants stay in the data but disappear from public pages. */
    @Transactional
    public Tenant setActive(Long id, boolean active) {
        Tenant tenant = tenants.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tenant not found."));
        tenant.setActive(active);
        return tenants.save(tenant);
    }
}
