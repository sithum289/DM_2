package com.vehicleservice.service;

import com.vehicleservice.dto.SparePartRequest;
import com.vehicleservice.model.oracle.SparePart;
import com.vehicleservice.repository.SparePartRepository;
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
public class SparePartService {

    @Autowired
    private SparePartRepository sparePartRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public List<SparePart> getAllParts() {
        return sparePartRepository.findAll();
    }

    public Optional<SparePart> getPartById(Long id) {
        return sparePartRepository.findById(id);
    }

    public List<SparePart> getLowStockParts() {
        return sparePartRepository.findLowStockParts();
    }

    public List<SparePart> searchParts(String name) {
        return sparePartRepository.findByPartNameContainingIgnoreCase(name);
    }

    public SparePart createPart(SparePartRequest request, MultipartFile photo) throws IOException {
        SparePart part = new SparePart();
        applyRequest(part, request);
        if (photo != null && !photo.isEmpty()) {
            part.setPhotoUrl(saveFile(photo, "parts"));
        }
        return sparePartRepository.save(part);
    }

    public SparePart updatePart(Long id, SparePartRequest request, MultipartFile photo) throws IOException {
        SparePart existing = sparePartRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Part not found"));
        applyRequest(existing, request);
        if (photo != null && !photo.isEmpty()) {
            existing.setPhotoUrl(saveFile(photo, "parts"));
        }
        return sparePartRepository.save(existing);
    }

    public SparePart updateStock(Long id, int quantity) {
        SparePart part = sparePartRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Part not found"));
        part.setStockQuantity(part.getStockQuantity() + quantity);
        return sparePartRepository.save(part);
    }

    public void deletePart(Long id) {
        sparePartRepository.deleteById(id);
    }

    private String saveFile(MultipartFile file, String subDir) throws IOException {
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path path = Paths.get(uploadDir, subDir);
        Files.createDirectories(path);
        Files.copy(file.getInputStream(), path.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        return "/uploads/" + subDir + "/" + fileName;
    }

    private void applyRequest(SparePart part, SparePartRequest request) {
        part.setPartName(request.getPartName());
        part.setPartNumber(request.getPartNumber());
        part.setCategory(request.getCategory());
        part.setUnitPrice(request.getUnitPrice());
        part.setStockQuantity(request.getStockQuantity());
        part.setReorderLevel(request.getReorderLevel());
        part.setSupplierName(request.getSupplierName());
    }
}
