package com.vehicleservice.repository.mongo;

import com.vehicleservice.model.mongo.DiagnosticData;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface DiagnosticDataRepository extends MongoRepository<DiagnosticData, String> {
    List<DiagnosticData> findByVehicleId(Long vehicleId);
    List<DiagnosticData> findByBookingId(Long bookingId);
}
