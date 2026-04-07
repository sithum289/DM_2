package com.vehicleservice.service;

import com.vehicleservice.model.oracle.Customer;
import com.vehicleservice.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Optional<Customer> getCustomerById(Long id) {
        return customerRepository.findById(id);
    }

    public Customer createCustomer(Customer customer, MultipartFile photo) throws IOException {
        if (customer.getDateJoined() == null) {
            customer.setDateJoined(LocalDate.now());
        }
        if (photo != null && !photo.isEmpty()) {
            String photoUrl = saveFile(photo, "customers");
            customer.setPhotoUrl(photoUrl);
        }
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, Customer updatedCustomer, MultipartFile photo) throws IOException {
        Customer existing = customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found: " + id));

        existing.setFullName(updatedCustomer.getFullName());
        existing.setEmail(updatedCustomer.getEmail());
        existing.setPhone(updatedCustomer.getPhone());
        existing.setAddress(updatedCustomer.getAddress());

        if (photo != null && !photo.isEmpty()) {
            String photoUrl = saveFile(photo, "customers");
            existing.setPhotoUrl(photoUrl);
        }

        return customerRepository.save(existing);
    }

    public void deleteCustomer(Long id) {
        customerRepository.deleteById(id);
    }

    public List<Customer> searchCustomers(String name) {
        return customerRepository.findByFullNameContainingIgnoreCase(name);
    }

    private String saveFile(MultipartFile file, String subDir) throws IOException {
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir, subDir);
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + subDir + "/" + fileName;
    }
}
