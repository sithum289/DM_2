package com.vehicleservice.repository;

import com.vehicleservice.model.oracle.ServiceBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<ServiceBooking, Long> {
    List<ServiceBooking> findByCustomer_CustomerId(Long customerId);
    List<ServiceBooking> findByVehicle_VehicleId(Long vehicleId);
    List<ServiceBooking> findByStatus(ServiceBooking.BookingStatus status);
}
