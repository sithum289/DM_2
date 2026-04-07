package com.vehicleservice.controller;

import com.vehicleservice.dto.SparePartDto;
import com.vehicleservice.dto.SparePartRequest;
import com.vehicleservice.service.SparePartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/spare-parts")
@CrossOrigin(origins = "http://localhost:3000")
public class SparePartController {

    @Autowired
    private SparePartService sparePartService;

    @GetMapping
    public ResponseEntity<List<SparePartDto>> getAllParts() {
        return ResponseEntity.ok(sparePartService.getAllParts().stream().map(SparePartDto::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SparePartDto> getPartById(@PathVariable Long id) {
        return sparePartService.getPartById(id)
            .map(SparePartDto::fromEntity)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<SparePartDto>> getLowStockParts() {
        return ResponseEntity.ok(sparePartService.getLowStockParts().stream().map(SparePartDto::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/search")
    public ResponseEntity<List<SparePartDto>> searchParts(@RequestParam String name) {
        return ResponseEntity.ok(sparePartService.searchParts(name).stream().map(SparePartDto::fromEntity).collect(Collectors.toList()));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<?> createPart(
            @RequestPart("part") SparePartRequest part,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        try {
            return ResponseEntity.ok(SparePartDto.fromEntity(sparePartService.createPart(part, photo)));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public ResponseEntity<?> updatePart(
            @PathVariable Long id,
            @RequestPart("part") SparePartRequest part,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        try {
            return ResponseEntity.ok(SparePartDto.fromEntity(sparePartService.updatePart(id, part, photo)));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/stock")
    public ResponseEntity<SparePartDto> updateStock(
            @PathVariable Long id,
            @RequestParam int quantity) {
        return ResponseEntity.ok(SparePartDto.fromEntity(sparePartService.updateStock(id, quantity)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePart(@PathVariable Long id) {
        sparePartService.deletePart(id);
        return ResponseEntity.noContent().build();
    }
}
