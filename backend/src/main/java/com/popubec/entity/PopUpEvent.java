package com.popubec.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.util.ArrayList;
import java.util.List;

/**
 * A pop-up event. date, startTime and endTime are plain strings so an unknown
 * value can be stored as "To Be Confirmed". status is one of: Draft, Published,
 * Cancelled, Completed.
 */
@Entity
@Table(name = "pop_up_events")
@JsonIgnoreProperties(ignoreUnknown = true)
public class PopUpEvent {

    public static final String TO_BE_CONFIRMED = "To Be Confirmed";
    public static final String DRAFT = "Draft";
    public static final String PUBLISHED = "Published";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "event_date", length = 30)
    private String date;

    @Column(length = 5)
    private String startTime;

    @Column(length = 5)
    private String endTime;

    @Column(length = 150)
    private String venue;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private int totalTents;

    @Column(nullable = false, length = 20)
    private String status;

    /** A picture as a small data URL. Empty when none was added. */
    @Column(columnDefinition = "LONGTEXT")
    private String image;


    /** Filled in by EventService when events are read. Never stored. */
    @Transient
    private List<Tent> tents = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getTotalTents() { return totalTents; }
    public void setTotalTents(int totalTents) { this.totalTents = totalTents; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public List<Tent> getTents() { return tents; }
    public void setTents(List<Tent> tents) { this.tents = tents; }
}
