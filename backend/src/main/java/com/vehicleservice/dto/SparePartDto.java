package com.vehicleservice.dto;

import com.vehicleservice.model.oracle.SparePart;
import java.math.BigDecimal;

public record SparePartDto(
        Long partId,
        String partName,
        String partNumber,
        String category,
        BigDecimal unitPrice,
        Integer stockQuantity,
        Integer reorderLevel,
        String supplierName,
        String photoUrl
) {
    public static SparePartDto fromEntity(SparePart part) {
        return new SparePartDto(
                part.getPartId(),
                part.getPartName(),
                part.getPartNumber(),
                part.getCategory(),
                part.getUnitPrice(),
                part.getStockQuantity(),
                part.getReorderLevel(),
                part.getSupplierName(),
                part.getPhotoUrl()
        );
    }
}
