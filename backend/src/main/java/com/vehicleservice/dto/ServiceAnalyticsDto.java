package com.vehicleservice.dto;

import java.math.BigDecimal;

public class ServiceAnalyticsDto {
    private String serviceType;
    private Long totalBookings;
    private Long completedBookings;
    private Long pendingBookings;
    private BigDecimal averageEstimatedCost;

    public String getServiceType() { return serviceType; }
    public void setServiceType(String serviceType) { this.serviceType = serviceType; }
    public Long getTotalBookings() { return totalBookings; }
    public void setTotalBookings(Long totalBookings) { this.totalBookings = totalBookings; }
    public Long getCompletedBookings() { return completedBookings; }
    public void setCompletedBookings(Long completedBookings) { this.completedBookings = completedBookings; }
    public Long getPendingBookings() { return pendingBookings; }
    public void setPendingBookings(Long pendingBookings) { this.pendingBookings = pendingBookings; }
    public BigDecimal getAverageEstimatedCost() { return averageEstimatedCost; }
    public void setAverageEstimatedCost(BigDecimal averageEstimatedCost) { this.averageEstimatedCost = averageEstimatedCost; }
}
