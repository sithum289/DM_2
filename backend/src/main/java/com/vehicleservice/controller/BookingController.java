package com.vehicleservice.controller;

import com.vehicleservice.dto.BookingDto;
import com.vehicleservice.dto.BookingRequest;
import com.vehicleservice.model.oracle.ServiceBooking;
import com.vehicleservice.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:3000")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @GetMapping
    public ResponseEntity<List<BookingDto>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings().stream().map(BookingDto::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingDto> getBookingById(@PathVariable Long id) {
        return bookingService.getBookingById(id)
            .map(BookingDto::fromEntity)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<BookingDto>> getBookingsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(bookingService.getBookingsByCustomerId(customerId).stream().map(BookingDto::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/vehicle/{vehicleId}")
    public ResponseEntity<List<BookingDto>> getBookingsByVehicle(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(bookingService.getBookingsByVehicleId(vehicleId).stream().map(BookingDto::fromEntity).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<BookingDto> createBooking(@RequestBody BookingRequest booking) {
        return ResponseEntity.ok(BookingDto.fromEntity(bookingService.createBooking(booking)));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<BookingDto> updateStatus(
            @PathVariable Long id,
            @RequestParam ServiceBooking.BookingStatus status) {
        return ResponseEntity.ok(BookingDto.fromEntity(bookingService.updateStatus(id, status)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BookingDto> updateBooking(
            @PathVariable Long id,
            @RequestBody BookingRequest booking) {
        return ResponseEntity.ok(BookingDto.fromEntity(bookingService.updateBooking(id, booking)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
        return ResponseEntity.noContent().build();
    }
}
