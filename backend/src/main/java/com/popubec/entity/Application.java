package com.popubec.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * A tenant's request for a tent at an event. status is one of: Pending, Approved,
 * Confirmed, Rejected, Cancelled. Only Approved and Confirmed applications hold a tent.
 */
@Entity
@Table(name = "applications")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Application {

    public static final String PENDING = "Pending";
    public static final String APPROVED = "Approved";
    public static final String CONFIRMED = "Confirmed";
    public static final String REJECTED = "Rejected";
    public static final String CANCELLED = "Cancelled";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long tenantId;

    @Column(nullable = false)
    private Long eventId;

    @Column(length = 10)
    private String preferredTentId;

    @Column(length = 10)
    private String tentId;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(length = 100)
    private String contactPerson;

    @Column(length = 30)
    private String contactNumber;

    @Column(length = 150)
    private String email;

    @Column(length = 300)
    private String businessSummary;

    @Column(length = 200)
    private String productsOffered;

    @Column(length = 500)
    private String remarks;

    @Column(nullable = false)
    private Instant submittedAt;

    private Instant reviewedAt;

    /**
     * A detached copy with the private details removed. Public pages need to know
     * which tents are taken and by whom, but not a tenant's contact details.
     */
    public Application publicCopy() {
        Application copy = new Application();
        copy.id = id;
        copy.tenantId = tenantId;
        copy.eventId = eventId;
        copy.tentId = tentId;
        copy.status = status;
        copy.submittedAt = submittedAt;
        return copy;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }

    public String getPreferredTentId() { return preferredTentId; }
    public void setPreferredTentId(String preferredTentId) { this.preferredTentId = preferredTentId; }

    public String getTentId() { return tentId; }
    public void setTentId(String tentId) { this.tentId = tentId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getContactPerson() { return contactPerson; }
    public void setContactPerson(String contactPerson) { this.contactPerson = contactPerson; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getBusinessSummary() { return businessSummary; }
    public void setBusinessSummary(String businessSummary) { this.businessSummary = businessSummary; }

    public String getProductsOffered() { return productsOffered; }
    public void setProductsOffered(String productsOffered) { this.productsOffered = productsOffered; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }

    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
}
