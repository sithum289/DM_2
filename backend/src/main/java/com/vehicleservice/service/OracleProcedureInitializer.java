package com.vehicleservice.service;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class OracleProcedureInitializer {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @PostConstruct
    public void initializeProcedures() {
        jdbcTemplate.execute("""
            CREATE OR REPLACE PROCEDURE GET_ALL_CUSTOMERS_WITH_STATS (
                p_result OUT SYS_REFCURSOR
            )
            AS
            BEGIN
                OPEN p_result FOR
                    SELECT
                        c.CUSTOMER_ID,
                        c.FULL_NAME,
                        c.EMAIL,
                        c.PHONE,
                        COUNT(DISTINCT v.VEHICLE_ID) AS VEHICLE_COUNT,
                        COUNT(DISTINCT b.BOOKING_ID) AS BOOKING_COUNT,
                        COUNT(DISTINCT CASE WHEN b.STATUS = 'COMPLETED' THEN b.BOOKING_ID END) AS COMPLETED_SERVICE_COUNT
                    FROM CUSTOMERS c
                    LEFT JOIN VEHICLES v ON v.CUSTOMER_ID = c.CUSTOMER_ID
                    LEFT JOIN SERVICE_BOOKINGS b ON b.CUSTOMER_ID = c.CUSTOMER_ID
                    GROUP BY c.CUSTOMER_ID, c.FULL_NAME, c.EMAIL, c.PHONE
                    ORDER BY c.CUSTOMER_ID;
            END;
            """);

        jdbcTemplate.execute("""
            CREATE OR REPLACE PROCEDURE GET_CUSTOMER_WITH_APPOINTMENT_COUNT (
                p_customer_id IN NUMBER,
                p_result OUT SYS_REFCURSOR
            )
            AS
            BEGIN
                OPEN p_result FOR
                    SELECT
                        c.CUSTOMER_ID,
                        c.FULL_NAME,
                        c.EMAIL,
                        COUNT(b.BOOKING_ID) AS APPOINTMENT_COUNT
                    FROM CUSTOMERS c
                    LEFT JOIN SERVICE_BOOKINGS b ON b.CUSTOMER_ID = c.CUSTOMER_ID
                    WHERE c.CUSTOMER_ID = p_customer_id
                    GROUP BY c.CUSTOMER_ID, c.FULL_NAME, c.EMAIL;
            END;
            """);

        jdbcTemplate.execute("""
            CREATE OR REPLACE PROCEDURE GET_SERVICE_ANALYTICS (
                p_result OUT SYS_REFCURSOR
            )
            AS
            BEGIN
                OPEN p_result FOR
                    SELECT
                        SERVICE_TYPE,
                        COUNT(*) AS TOTAL_BOOKINGS,
                        SUM(CASE WHEN STATUS = 'COMPLETED' THEN 1 ELSE 0 END) AS COMPLETED_BOOKINGS,
                        SUM(CASE WHEN STATUS IN ('PENDING', 'CONFIRMED', 'IN_PROGRESS') THEN 1 ELSE 0 END) AS PENDING_BOOKINGS,
                        ROUND(AVG(NVL(ESTIMATED_COST, 0)), 2) AS AVERAGE_ESTIMATED_COST
                    FROM SERVICE_BOOKINGS
                    GROUP BY SERVICE_TYPE
                    ORDER BY SERVICE_TYPE;
            END;
            """);
    }
}
