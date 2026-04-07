package com.vehicleservice.repository.mongo;

import com.vehicleservice.model.mongo.ServiceTechnicianNote;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ServiceTechnicianNoteRepository extends MongoRepository<ServiceTechnicianNote, String> {
    List<ServiceTechnicianNote> findByBookingId(Long bookingId);
    List<ServiceTechnicianNote> findByVehicleId(Long vehicleId);
}
