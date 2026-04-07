package com.vehicleservice.controller;

import com.vehicleservice.dto.InvoiceDto;
import com.vehicleservice.dto.PaymentRequest;
import com.vehicleservice.service.InvoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = "http://localhost:3000")
public class InvoiceController {

    @Autowired
    private InvoiceService invoiceService;

    @GetMapping
    public ResponseEntity<List<InvoiceDto>> getAllInvoices() {
        return ResponseEntity.ok(invoiceService.getAllInvoices().stream().map(InvoiceDto::fromEntity).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceDto> getInvoiceById(@PathVariable Long id) {
        return invoiceService.getInvoiceById(id).map(InvoiceDto::fromEntity).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<InvoiceDto> getInvoiceByBookingId(@PathVariable Long bookingId) {
        return invoiceService.getInvoiceByBookingId(bookingId).map(InvoiceDto::fromEntity).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/booking/{bookingId}")
    public ResponseEntity<InvoiceDto> createInvoice(@PathVariable Long bookingId) {
        return ResponseEntity.ok(InvoiceDto.fromEntity(invoiceService.createOrUpdateInvoiceForBooking(bookingId)));
    }

    @PostMapping("/booking/{bookingId}/pay")
    public ResponseEntity<InvoiceDto> payInvoice(@PathVariable Long bookingId, @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(InvoiceDto.fromEntity(invoiceService.payInvoice(bookingId, request)));
    }
}
