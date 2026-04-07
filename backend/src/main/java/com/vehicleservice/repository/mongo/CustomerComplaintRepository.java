package com.vehicleservice.repository.mongo;

import com.vehicleservice.model.mongo.CustomerComplaint;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface CustomerComplaintRepository extends MongoRepository<CustomerComplaint, String> {
    List<CustomerComplaint> findByCustomerId(Long customerId);
    List<CustomerComplaint> findByBookingId(Long bookingId);
}
