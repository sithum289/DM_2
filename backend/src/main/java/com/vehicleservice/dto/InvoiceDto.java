package com.vehicleservice.dto;

import com.vehicleservice.model.oracle.Invoice;
import java.math.BigDecimal;
import java.time.LocalDate;

public record InvoiceDto(
        Long invoiceId,
        Long bookingId,
        LocalDate invoiceDate,
        BigDecimal totalAmount,
        String paymentStatus,
        String paymentMethod,
        LocalDate dueDate
) {
    public static InvoiceDto fromEntity(Invoice invoice) {
        return new InvoiceDto(
                invoice.getInvoiceId(),
                invoice.getBooking() != null ? invoice.getBooking().getBookingId() : null,
                invoice.getInvoiceDate(),
                invoice.getTotalAmount(),
                invoice.getPaymentStatus() != null ? invoice.getPaymentStatus().name() : null,
                invoice.getPaymentMethod(),
                invoice.getDueDate()
        );
    }
}
