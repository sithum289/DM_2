package com.vehicleservice.model.mongo;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Document(collection = "diagnostic_data")
public class DiagnosticData {
    @Id
    private String id;
    private Long vehicleId;
    private Long bookingId;
    private LocalDateTime diagnosticDate = LocalDateTime.now();
    private String technicianName;
    private Map<String, Object> engineMetrics;
    private Map<String, Object> brakeMetrics;
    private Map<String, Object> transmissionMetrics;
    private List<String> faultCodes;
    private String overallCondition;
    private String recommendations;
    private List<String> photoUrls;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public LocalDateTime getDiagnosticDate() { return diagnosticDate; }
    public void setDiagnosticDate(LocalDateTime diagnosticDate) { this.diagnosticDate = diagnosticDate; }
    public String getTechnicianName() { return technicianName; }
    public void setTechnicianName(String technicianName) { this.technicianName = technicianName; }
    public Map<String, Object> getEngineMetrics() { return engineMetrics; }
    public void setEngineMetrics(Map<String, Object> engineMetrics) { this.engineMetrics = engineMetrics; }
    public Map<String, Object> getBrakeMetrics() { return brakeMetrics; }
    public void setBrakeMetrics(Map<String, Object> brakeMetrics) { this.brakeMetrics = brakeMetrics; }
    public Map<String, Object> getTransmissionMetrics() { return transmissionMetrics; }
    public void setTransmissionMetrics(Map<String, Object> transmissionMetrics) { this.transmissionMetrics = transmissionMetrics; }
    public List<String> getFaultCodes() { return faultCodes; }
    public void setFaultCodes(List<String> faultCodes) { this.faultCodes = faultCodes; }
    public String getOverallCondition() { return overallCondition; }
    public void setOverallCondition(String overallCondition) { this.overallCondition = overallCondition; }
    public String getRecommendations() { return recommendations; }
    public void setRecommendations(String recommendations) { this.recommendations = recommendations; }
    public List<String> getPhotoUrls() { return photoUrls; }
    public void setPhotoUrls(List<String> photoUrls) { this.photoUrls = photoUrls; }
}
