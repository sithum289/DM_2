package com.vehicleservice.controller.mongo;

import com.vehicleservice.model.mongo.VehicleServiceHistory;
import com.vehicleservice.repository.mongo.VehicleServiceHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mongo/service-history")
@CrossOrigin(origins = "http://localhost:3000")
public class VehicleServiceHistoryController {

    @Autowired
    private VehicleServiceHistoryRepository repository;

    @GetMapping
    public ResponseEntity<List<VehicleServiceHistory>> getAll(
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) Long bookingId) {
        if (customerId != null) {
            return ResponseEntity.ok(repository.findByCustomerId(customerId));
        }
        if (vehicleId != null) {
            return ResponseEntity.ok(repository.findByVehicleId(vehicleId));
        }
        if (bookingId != null) {
            return ResponseEntity.ok(repository.findByBookingId(bookingId));
        }
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VehicleServiceHistory> getById(@PathVariable String id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<VehicleServiceHistory> create(@RequestBody VehicleServiceHistory history) {
        return ResponseEntity.ok(repository.save(history));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VehicleServiceHistory> update(@PathVariable String id, @RequestBody VehicleServiceHistory history) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        history.setId(id);
        return ResponseEntity.ok(repository.save(history));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
