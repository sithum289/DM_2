package com.vehicleservice.dto;

import com.vehicleservice.model.oracle.Vehicle;

public record VehicleDto(
        Long vehicleId,
        Long customerId,
        String customerName,
        String licensePlate,
        String make,
        String model,
        Integer year,
        String color,
        String vin,
        Integer mileage,
        String photoUrl
) {
    public static VehicleDto fromEntity(Vehicle vehicle) {
        Long customerId = vehicle.getCustomer() != null ? vehicle.getCustomer().getCustomerId() : null;
        String customerName = vehicle.getCustomer() != null ? vehicle.getCustomer().getFullName() : null;

        return new VehicleDto(
                vehicle.getVehicleId(),
                customerId,
                customerName,
                vehicle.getLicensePlate(),
                vehicle.getMake(),
                vehicle.getModel(),
                vehicle.getYear(),
                vehicle.getColor(),
                vehicle.getVin(),
                vehicle.getMileage(),
                vehicle.getPhotoUrl()
        );
    }
}
