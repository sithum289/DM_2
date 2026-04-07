package com.vehicleservice.dto;

import com.vehicleservice.model.oracle.ServiceBooking;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record BookingDto(
        Long bookingId,
        Long customerId,
        String customerName,
        Long vehicleId,
        String vehicleLabel,
        String serviceType,
        LocalDateTime bookingDate,
        LocalDateTime scheduledDate,
        String status,
        String technicianName,
        BigDecimal estimatedCost,
        String notes
) {
    public static BookingDto fromEntity(ServiceBooking booking) {
        Long customerId = booking.getCustomer() != null ? booking.getCustomer().getCustomerId() : null;
        String customerName = booking.getCustomer() != null ? booking.getCustomer().getFullName() : null;
        Long vehicleId = booking.getVehicle() != null ? booking.getVehicle().getVehicleId() : null;
        String vehicleLabel = booking.getVehicle() != null
                ? booking.getVehicle().getMake() + " " + booking.getVehicle().getModel() + " (" + booking.getVehicle().getLicensePlate() + ")"
                : null;

        return new BookingDto(
                booking.getBookingId(),
                customerId,
                customerName,
                vehicleId,
                vehicleLabel,
                booking.getServiceType(),
                booking.getBookingDate(),
                booking.getScheduledDate(),
                booking.getStatus() != null ? booking.getStatus().name() : null,
                booking.getTechnicianName(),
                booking.getEstimatedCost(),
                booking.getNotes()
        );
    }
}
