package com.vehicleservice.controller.mongo;

import com.vehicleservice.model.mongo.CustomerComplaint;
import com.vehicleservice.repository.mongo.CustomerComplaintRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/mongo/complaints")
@CrossOrigin(origins = "http://localhost:3000")
public class CustomerComplaintController {

    @Autowired
    private CustomerComplaintRepository repository;

    @GetMapping
    public ResponseEntity<List<CustomerComplaint>> getAll(
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) Long bookingId) {
        if (customerId != null) {
            return ResponseEntity.ok(repository.findByCustomerId(customerId));
        }
        if (bookingId != null) {
            return ResponseEntity.ok(repository.findByBookingId(bookingId));
        }
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerComplaint> getById(@PathVariable String id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<CustomerComplaint> create(@RequestBody CustomerComplaint complaint) {
        return ResponseEntity.ok(repository.save(complaint));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CustomerComplaint> update(@PathVariable String id, @RequestBody CustomerComplaint complaint) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        complaint.setId(id);
        return ResponseEntity.ok(repository.save(complaint));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
