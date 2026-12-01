package com.popubec.controller;

import com.popubec.entity.PopUpEvent;
import com.popubec.entity.Tent;
import com.popubec.entity.User;
import com.popubec.security.Access;
import com.popubec.service.EventService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService events;
    private final Access access;

    public EventController(EventService events, Access access) {
        this.events = events;
        this.access = access;
    }

    @GetMapping
    public List<PopUpEvent> list(HttpServletRequest request) {
        return events.list(isAdmin(request));
    }

    @GetMapping("/{id}")
    public PopUpEvent get(@PathVariable Long id, HttpServletRequest request) {
        return events.get(id, isAdmin(request));
    }

    @GetMapping("/{id}/tents")
    public List<Tent> tents(@PathVariable Long id, HttpServletRequest request) {
        return events.tentsOf(id, isAdmin(request));
    }

    @PostMapping
    public PopUpEvent create(@RequestBody PopUpEvent draft, HttpServletRequest request) {
        access.requireRole(request, User.ADMIN);
        return events.save(null, draft);
    }

    @PutMapping("/{id}")
    public PopUpEvent update(
            @PathVariable Long id, @RequestBody PopUpEvent draft, HttpServletRequest request) {
        access.requireRole(request, User.ADMIN);
        return events.save(id, draft);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpServletRequest request) {
        access.requireRole(request, User.ADMIN);
        events.delete(id);
    }

    private boolean isAdmin(HttpServletRequest request) {
        return access.current(request).filter(u -> User.ADMIN.equals(u.getRole())).isPresent();
    }
}
