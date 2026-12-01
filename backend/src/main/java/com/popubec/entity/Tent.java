package com.popubec.entity;

/**
 * One tent of an event. Tents are not stored: they are derived from the event's
 * totalTents and its Approved / Confirmed applications (see TentService).
 */
public class Tent {

    public static final String AVAILABLE = "Available";
    public static final String RESERVED = "Reserved";

    private String id;
    private int number;
    private String status;
    private Long tenantId;

    public Tent(String id, int number, String status, Long tenantId) {
        this.id = id;
        this.number = number;
        this.status = status;
        this.tenantId = tenantId;
    }

    public String getId() { return id; }
    public int getNumber() { return number; }
    public String getStatus() { return status; }
    public Long getTenantId() { return tenantId; }
}
