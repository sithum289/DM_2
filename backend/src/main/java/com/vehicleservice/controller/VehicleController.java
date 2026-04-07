package com.vehicleservice.controller;

import com.vehicleservice.dto.VehicleDto;
import com.vehicleservice.dto.VehicleRequest;
import com.vehicleservice.service.VehicleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/vehicles")
@CrossOrigin(origins = "http://localhost:3000")
public class VehicleController {

    @Autowired
    private VehicleService vehicleService;

    @GetMapping
    public ResponseEntity<List<VehicleDto>> getAllVehicles() {
        return ResponseEntity.ok(vehicleService.getAllVehicles().stream().map(VehicleDto::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VehicleDto> getVehicleById(@PathVariable Long id) {
        return vehicleService.getVehicleById(id)
            .map(VehicleDto::fromEntity)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<VehicleDto>> getVehiclesByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(vehicleService.getVehiclesByCustomerId(customerId).stream().map(VehicleDto::fromEntity).collect(Collectors.toList()));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<?> createVehicle(
            @RequestPart("vehicle") VehicleRequest vehicle,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        try {
            return ResponseEntity.ok(VehicleDto.fromEntity(vehicleService.createVehicle(vehicle, photo)));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public ResponseEntity<?> updateVehicle(
            @PathVariable Long id,
            @RequestPart("vehicle") VehicleRequest vehicle,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        try {
            return ResponseEntity.ok(VehicleDto.fromEntity(vehicleService.updateVehicle(id, vehicle, photo)));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehicle(@PathVariable Long id) {
        vehicleService.deleteVehicle(id);
        return ResponseEntity.noContent().build();
    }
}
