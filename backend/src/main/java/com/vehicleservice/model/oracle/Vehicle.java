package com.vehicleservice.model.oracle;

import jakarta.persistence.*;

@Entity
@Table(name = "VEHICLES")
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "vehicle_seq")
    @SequenceGenerator(name = "vehicle_seq", sequenceName = "VEHICLE_SEQ", allocationSize = 1)
    @Column(name = "VEHICLE_ID")
    private Long vehicleId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CUSTOMER_ID", nullable = false)
    private Customer customer;

    @Column(name = "LICENSE_PLATE", unique = true, nullable = false, length = 20)
    private String licensePlate;

    @Column(name = "MAKE", nullable = false, length = 50)
    private String make;

    @Column(name = "MODEL", nullable = false, length = 50)
    private String model;

    @Column(name = "YEAR", nullable = false)
    private Integer year;

    @Column(name = "COLOR", length = 30)
    private String color;

    @Column(name = "VIN", unique = true, length = 17)
    private String vin;

    @Column(name = "MILEAGE")
    private Integer mileage;

    @Column(name = "PHOTO_URL", length = 300)
    private String photoUrl;

    // Constructors
    public Vehicle() {}

    // Getters and Setters
    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public String getLicensePlate() { return licensePlate; }
    public void setLicensePlate(String licensePlate) { this.licensePlate = licensePlate; }
    public String getMake() { return make; }
    public void setMake(String make) { this.make = make; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getVin() { return vin; }
    public void setVin(String vin) { this.vin = vin; }
    public Integer getMileage() { return mileage; }
    public void setMileage(Integer mileage) { this.mileage = mileage; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
}
