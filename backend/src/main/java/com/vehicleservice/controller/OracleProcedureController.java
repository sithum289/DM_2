package com.vehicleservice.controller;

import com.vehicleservice.dto.CustomerAppointmentCountDto;
import com.vehicleservice.dto.CustomerStatsDto;
import com.vehicleservice.dto.ServiceAnalyticsDto;
import com.vehicleservice.service.OracleProcedureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/oracle-procedures")
@CrossOrigin(origins = "http://localhost:3000")
public class OracleProcedureController {

    @Autowired
    private OracleProcedureService oracleProcedureService;

    @GetMapping("/customers-with-stats")
    public ResponseEntity<List<CustomerStatsDto>> getAllCustomersWithStats() {
        return ResponseEntity.ok(oracleProcedureService.getAllCustomersWithStats());
    }

    @GetMapping("/customers/{customerId}/appointment-count")
    public ResponseEntity<CustomerAppointmentCountDto> getCustomerWithAppointmentCount(@PathVariable Long customerId) {
        return ResponseEntity.ok(oracleProcedureService.getCustomerWithAppointmentCount(customerId));
    }

    @GetMapping("/service-analytics")
    public ResponseEntity<List<ServiceAnalyticsDto>> getServiceAnalytics() {
        return ResponseEntity.ok(oracleProcedureService.getServiceAnalytics());
    }
}
