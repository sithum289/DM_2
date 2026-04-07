package com.vehicleservice.service;

import com.vehicleservice.dto.VehicleRequest;
import com.vehicleservice.model.oracle.Vehicle;
import com.vehicleservice.repository.CustomerRepository;
import com.vehicleservice.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class VehicleService {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }

    public Optional<Vehicle> getVehicleById(Long id) {
        return vehicleRepository.findById(id);
    }

    public List<Vehicle> getVehiclesByCustomerId(Long customerId) {
        return vehicleRepository.findByCustomer_CustomerId(customerId);
    }

    public Vehicle createVehicle(VehicleRequest request, MultipartFile photo) throws IOException {
        Vehicle vehicle = new Vehicle();
        applyRequest(vehicle, request);
        if (photo != null && !photo.isEmpty()) {
            vehicle.setPhotoUrl(saveFile(photo, "vehicles"));
        }
        return vehicleRepository.save(vehicle);
    }

    public Vehicle updateVehicle(Long id, VehicleRequest request, MultipartFile photo) throws IOException {
        Vehicle existing = vehicleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Vehicle not found"));
        applyRequest(existing, request);
        if (photo != null && !photo.isEmpty()) {
            existing.setPhotoUrl(saveFile(photo, "vehicles"));
        }
        return vehicleRepository.save(existing);
    }

    public void deleteVehicle(Long id) {
        vehicleRepository.deleteById(id);
    }

    private String saveFile(MultipartFile file, String subDir) throws IOException {
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path path = Paths.get(uploadDir, subDir);
        Files.createDirectories(path);
        Files.copy(file.getInputStream(), path.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + subDir + "/" + fileName;
    }

    private void applyRequest(Vehicle vehicle, VehicleRequest request) {
        vehicle.setCustomer(customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found: " + request.getCustomerId())));
        vehicle.setMake(request.getMake());
        vehicle.setModel(request.getModel());
        vehicle.setYear(request.getYear());
        vehicle.setColor(request.getColor());
        vehicle.setMileage(request.getMileage());
        vehicle.setLicensePlate(request.getLicensePlate());
        vehicle.setVin(request.getVin());
    }
}
