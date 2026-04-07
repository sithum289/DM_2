package com.vehicleservice.dto;

public class CustomerStatsDto {
    private Long customerId;
    private String fullName;
    private String email;
    private String phone;
    private Long vehicleCount;
    private Long bookingCount;
    private Long completedServiceCount;

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Long getVehicleCount() { return vehicleCount; }
    public void setVehicleCount(Long vehicleCount) { this.vehicleCount = vehicleCount; }
    public Long getBookingCount() { return bookingCount; }
    public void setBookingCount(Long bookingCount) { this.bookingCount = bookingCount; }
    public Long getCompletedServiceCount() { return completedServiceCount; }
    public void setCompletedServiceCount(Long completedServiceCount) { this.completedServiceCount = completedServiceCount; }
}
