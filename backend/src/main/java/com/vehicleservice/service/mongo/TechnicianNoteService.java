package com.vehicleservice.service.mongo;

import com.vehicleservice.model.mongo.ServiceTechnicianNote;
import com.vehicleservice.repository.mongo.ServiceTechnicianNoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class TechnicianNoteService {

    @Autowired
    private ServiceTechnicianNoteRepository repository;

    public List<ServiceTechnicianNote> getAll(Long bookingId, Long vehicleId) {
        if (bookingId != null) {
            return repository.findByBookingId(bookingId);
        }
        if (vehicleId != null) {
            return repository.findByVehicleId(vehicleId);
        }
        return repository.findAll();
    }

    public Optional<ServiceTechnicianNote> getById(String id) {
        return repository.findById(id);
    }

    public Optional<ServiceTechnicianNote> getLatestByBookingId(Long bookingId) {
        return repository.findByBookingId(bookingId).stream()
                .max(Comparator.comparing(ServiceTechnicianNote::getCreatedAt, Comparator.nullsLast(LocalDateTime::compareTo)));
    }

    public ServiceTechnicianNote save(ServiceTechnicianNote note) {
        if (note.getCreatedAt() == null) {
            note.setCreatedAt(LocalDateTime.now());
        }
        return repository.save(note);
    }

    public void delete(String id) {
        repository.deleteById(id);
    }
}
