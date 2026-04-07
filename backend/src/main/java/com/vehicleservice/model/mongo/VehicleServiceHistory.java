package com.vehicleservice.model.mongo;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Document(collection = "service_history")
public class VehicleServiceHistory {
    @Id
    private String id;
    private Long customerId;
    private Long vehicleId;
    private Long bookingId;
    private String serviceType;
    private LocalDateTime serviceDate;
    private String technicianName;
    private List<Map<String, Object>> partsUsed;
    private String serviceOutcome;
    private List<String> photoUrls;
    private Integer mileageAtService;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public String getServiceType() { return serviceType; }
    public void setServiceType(String serviceType) { this.serviceType = serviceType; }
    public LocalDateTime getServiceDate() { return serviceDate; }
    public void setServiceDate(LocalDateTime serviceDate) { this.serviceDate = serviceDate; }
    public String getTechnicianName() { return technicianName; }
    public void setTechnicianName(String technicianName) { this.technicianName = technicianName; }
    public List<Map<String, Object>> getPartsUsed() { return partsUsed; }
    public void setPartsUsed(List<Map<String, Object>> partsUsed) { this.partsUsed = partsUsed; }
    public String getServiceOutcome() { return serviceOutcome; }
    public void setServiceOutcome(String serviceOutcome) { this.serviceOutcome = serviceOutcome; }
    public List<String> getPhotoUrls() { return photoUrls; }
    public void setPhotoUrls(List<String> photoUrls) { this.photoUrls = photoUrls; }
    public Integer getMileageAtService() { return mileageAtService; }
    public void setMileageAtService(Integer mileageAtService) { this.mileageAtService = mileageAtService; }
}
