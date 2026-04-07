package com.vehicleservice.controller.mongo;

import com.vehicleservice.model.mongo.DiagnosticData;
import com.vehicleservice.repository.mongo.DiagnosticDataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/mongo/diagnostics")
@CrossOrigin(origins = "http://localhost:3000")
public class DiagnosticDataController {

    @Autowired
    private DiagnosticDataRepository repository;

    @GetMapping
    public ResponseEntity<List<DiagnosticData>> getAll(
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) Long bookingId) {
        if (vehicleId != null) {
            return ResponseEntity.ok(repository.findByVehicleId(vehicleId));
        }
        if (bookingId != null) {
            return ResponseEntity.ok(repository.findByBookingId(bookingId));
        }
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DiagnosticData> getById(@PathVariable String id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<DiagnosticData> create(@RequestBody DiagnosticData diagnosticData) {
        return ResponseEntity.ok(repository.save(diagnosticData));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DiagnosticData> update(@PathVariable String id, @RequestBody DiagnosticData diagnosticData) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        diagnosticData.setId(id);
        return ResponseEntity.ok(repository.save(diagnosticData));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
