package com.vehicleservice.repository;

import com.vehicleservice.model.oracle.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByEmail(String email);

    List<Customer> findByFullNameContainingIgnoreCase(String name);

    @Query("SELECT c FROM Customer c WHERE c.phone = :phone")
    Optional<Customer> findByPhone(@Param("phone") String phone);

    @Query(value = "SELECT * FROM CUSTOMERS WHERE ROWNUM <= :limit ORDER BY DATE_JOINED DESC", nativeQuery = true)
    List<Customer> findRecentCustomers(@Param("limit") int limit);

    boolean existsByEmail(String email);
}
