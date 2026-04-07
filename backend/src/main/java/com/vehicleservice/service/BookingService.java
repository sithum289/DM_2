package com.vehicleservice.service;

import com.vehicleservice.dto.BookingRequest;
import com.vehicleservice.model.mongo.VehicleServiceHistory;
import com.vehicleservice.model.oracle.ServiceBooking;
import com.vehicleservice.repository.BookingRepository;
import com.vehicleservice.repository.CustomerRepository;
import com.vehicleservice.repository.VehicleRepository;
import com.vehicleservice.repository.mongo.VehicleServiceHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private VehicleServiceHistoryRepository vehicleServiceHistoryRepository;

    public List<ServiceBooking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<ServiceBooking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    public List<ServiceBooking> getBookingsByCustomerId(Long customerId) {
        return bookingRepository.findByCustomer_CustomerId(customerId);
    }

    public List<ServiceBooking> getBookingsByVehicleId(Long vehicleId) {
        return bookingRepository.findByVehicle_VehicleId(vehicleId);
    }

    public ServiceBooking createBooking(BookingRequest request) {
        ServiceBooking booking = new ServiceBooking();
        applyRequest(booking, request, true);
        booking.setBookingDate(LocalDateTime.now());
        return bookingRepository.save(booking);
    }

    public ServiceBooking updateStatus(Long id, ServiceBooking.BookingStatus status) {
        ServiceBooking booking = bookingRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setStatus(status);
        ServiceBooking saved = bookingRepository.save(booking);
        if (status == ServiceBooking.BookingStatus.COMPLETED) {
            syncServiceHistory(saved);
            invoiceService.createOrUpdateInvoiceForBooking(id);
        }
        return saved;
    }

    public ServiceBooking updateBooking(Long id, BookingRequest request) {
        ServiceBooking existing = bookingRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
        applyRequest(existing, request, false);
        ServiceBooking saved = bookingRepository.save(existing);
        if (saved.getStatus() == ServiceBooking.BookingStatus.COMPLETED) {
            syncServiceHistory(saved);
            invoiceService.createOrUpdateInvoiceForBooking(id);
        }
        return saved;
    }

    public void deleteBooking(Long id) {
        bookingRepository.deleteById(id);
    }

    private void applyRequest(ServiceBooking booking, BookingRequest request, boolean creating) {
        booking.setCustomer(customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found: " + request.getCustomerId())));
        booking.setVehicle(vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new RuntimeException("Vehicle not found: " + request.getVehicleId())));
        booking.setServiceType(request.getServiceType());
        booking.setScheduledDate(request.getScheduledDate());
        booking.setTechnicianName(request.getTechnicianName());
        booking.setEstimatedCost(request.getEstimatedCost());
        booking.setNotes(request.getNotes());
        if (request.getStatus() == null || request.getStatus().isBlank()) {
            booking.setStatus(creating ? ServiceBooking.BookingStatus.PENDING : booking.getStatus());
        } else {
            booking.setStatus(ServiceBooking.BookingStatus.valueOf(request.getStatus()));
        }
    }

    private void syncServiceHistory(ServiceBooking booking) {
        VehicleServiceHistory history = vehicleServiceHistoryRepository.findFirstByBookingId(booking.getBookingId())
                .orElseGet(VehicleServiceHistory::new);
        history.setCustomerId(booking.getCustomer().getCustomerId());
        history.setVehicleId(booking.getVehicle().getVehicleId());
        history.setBookingId(booking.getBookingId());
        history.setServiceType(booking.getServiceType());
        history.setServiceDate(booking.getScheduledDate() != null ? booking.getScheduledDate() : LocalDateTime.now());
        history.setTechnicianName(booking.getTechnicianName());
        history.setMileageAtService(booking.getVehicle().getMileage());
        history.setServiceOutcome((booking.getNotes() == null || booking.getNotes().isBlank()) ? "Service completed" : booking.getNotes());
        vehicleServiceHistoryRepository.save(history);
    }
}
