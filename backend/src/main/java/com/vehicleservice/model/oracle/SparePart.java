package com.vehicleservice.model.oracle;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "SPARE_PARTS")
public class SparePart {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "part_seq")
    @SequenceGenerator(name = "part_seq", sequenceName = "PART_SEQ", allocationSize = 1)
    @Column(name = "PART_ID")
    private Long partId;

    @Column(name = "PART_NAME", nullable = false, length = 150)
    private String partName;

    @Column(name = "PART_NUMBER", unique = true, nullable = false, length = 50)
    private String partNumber;

    @Column(name = "CATEGORY", length = 80)
    private String category;

    @Column(name = "PRICE", precision = 10, scale = 2, nullable = false)
    private BigDecimal unitPrice;

    @Column(name = "QUANTITY", nullable = false)
    private Integer stockQuantity;

    @Column(name = "REORDER_LEVEL")
    private Integer reorderLevel;

    @Column(name = "SUPPLIER", length = 100)
    private String supplierName;

    @Column(name = "PHOTO_URL", length = 300)
    private String photoUrl;

    public SparePart() {}

    public Long getPartId() { return partId; }
    public void setPartId(Long partId) { this.partId = partId; }
    public String getPartName() { return partName; }
    public void setPartName(String partName) { this.partName = partName; }
    public String getPartNumber() { return partNumber; }
    public void setPartNumber(String partNumber) { this.partNumber = partNumber; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public Integer getReorderLevel() { return reorderLevel; }
    public void setReorderLevel(Integer reorderLevel) { this.reorderLevel = reorderLevel; }
    public String getSupplierName() { return supplierName; }
    public void setSupplierName(String supplierName) { this.supplierName = supplierName; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
}
