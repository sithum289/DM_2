package com.vehicleservice.repository.mongo;

import com.vehicleservice.model.mongo.VehicleServiceHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface VehicleServiceHistoryRepository extends MongoRepository<VehicleServiceHistory, String> {
    List<VehicleServiceHistory> findByCustomerId(Long customerId);
    List<VehicleServiceHistory> findByVehicleId(Long vehicleId);
    List<VehicleServiceHistory> findByBookingId(Long bookingId);
    Optional<VehicleServiceHistory> findFirstByBookingId(Long bookingId);
}
