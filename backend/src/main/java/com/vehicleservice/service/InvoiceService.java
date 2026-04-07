package com.vehicleservice.service;

import com.vehicleservice.dto.PaymentRequest;
import com.vehicleservice.model.oracle.Invoice;
import com.vehicleservice.model.oracle.ServiceBooking;
import com.vehicleservice.repository.BookingRepository;
import com.vehicleservice.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class InvoiceService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private BookingRepository bookingRepository;

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    public Optional<Invoice> getInvoiceById(Long id) {
        return invoiceRepository.findById(id);
    }

    public Optional<Invoice> getInvoiceByBookingId(Long bookingId) {
        return invoiceRepository.findByBooking_BookingId(bookingId);
    }

    public Invoice createOrUpdateInvoiceForBooking(Long bookingId) {
        ServiceBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found: " + bookingId));

        Invoice invoice = invoiceRepository.findByBooking_BookingId(bookingId).orElseGet(Invoice::new);
        invoice.setBooking(booking);
        invoice.setInvoiceDate(LocalDate.now());
        invoice.setDueDate(LocalDate.now().plusDays(7));
        invoice.setTotalAmount(resolveAmount(booking.getEstimatedCost()));
        if (invoice.getPaymentStatus() == null) {
            invoice.setPaymentStatus(Invoice.PaymentStatus.PENDING);
        }
        return invoiceRepository.save(invoice);
    }

    public Invoice payInvoice(Long bookingId, PaymentRequest request) {
        Invoice invoice = createOrUpdateInvoiceForBooking(bookingId);
        invoice.setPaymentMethod(request.getPaymentMethod());
        invoice.setPaymentStatus(Invoice.PaymentStatus.PAID);
        invoice.setPaidDate(LocalDate.now());
        if (request.getAmount() != null && request.getAmount().compareTo(BigDecimal.ZERO) > 0) {
            invoice.setTotalAmount(request.getAmount().setScale(2, RoundingMode.HALF_UP));
        }
        return invoiceRepository.save(invoice);
    }

    private BigDecimal resolveAmount(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return amount.setScale(2, RoundingMode.HALF_UP);
    }
}
