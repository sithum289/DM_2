package com.vehicleservice.controller.mongo;

import com.vehicleservice.model.mongo.ServiceTechnicianNote;
import com.vehicleservice.service.mongo.TechnicianNoteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/mongo/technician-notes")
@CrossOrigin(origins = "http://localhost:3000")
public class ServiceTechnicianNoteController {

    @Autowired
    private TechnicianNoteService service;

    @GetMapping
    public ResponseEntity<List<ServiceTechnicianNote>> getAll(
            @RequestParam(required = false) Long bookingId,
            @RequestParam(required = false) Long vehicleId) {
        return ResponseEntity.ok(service.getAll(bookingId, vehicleId));
    }

    @GetMapping("/latest")
    public ResponseEntity<ServiceTechnicianNote> getLatestByBooking(@RequestParam Long bookingId) {
        return service.getLatestByBookingId(bookingId).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceTechnicianNote> getById(@PathVariable String id) {
        return service.getById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ServiceTechnicianNote> create(@RequestBody ServiceTechnicianNote note) {
        return ResponseEntity.ok(service.save(note));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceTechnicianNote> update(@PathVariable String id, @RequestBody ServiceTechnicianNote note) {
        note.setId(id);
        return ResponseEntity.ok(service.save(note));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
