package com.vehicleservice.service;

import com.vehicleservice.dto.CustomerAppointmentCountDto;
import com.vehicleservice.dto.CustomerStatsDto;
import com.vehicleservice.dto.ServiceAnalyticsDto;
import oracle.jdbc.OracleTypes;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.math.BigDecimal;
import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

@Service
public class OracleProcedureService {

    @Autowired
    private DataSource dataSource;

    public List<CustomerStatsDto> getAllCustomersWithStats() {
        String sql = "{call GET_ALL_CUSTOMERS_WITH_STATS(?)}";
        List<CustomerStatsDto> results = new ArrayList<>();

        try (Connection connection = dataSource.getConnection();
             CallableStatement statement = connection.prepareCall(sql)) {
            statement.registerOutParameter(1, OracleTypes.CURSOR);
            statement.execute();

            try (ResultSet resultSet = (ResultSet) statement.getObject(1)) {
                while (resultSet.next()) {
                    CustomerStatsDto item = new CustomerStatsDto();
                    item.setCustomerId(resultSet.getLong("CUSTOMER_ID"));
                    item.setFullName(resultSet.getString("FULL_NAME"));
                    item.setEmail(resultSet.getString("EMAIL"));
                    item.setPhone(resultSet.getString("PHONE"));
                    item.setVehicleCount(resultSet.getLong("VEHICLE_COUNT"));
                    item.setBookingCount(resultSet.getLong("BOOKING_COUNT"));
                    item.setCompletedServiceCount(resultSet.getLong("COMPLETED_SERVICE_COUNT"));
                    results.add(item);
                }
            }
        } catch (SQLException exception) {
            throw new RuntimeException("Failed to execute GET_ALL_CUSTOMERS_WITH_STATS", exception);
        }

        return results;
    }

    public CustomerAppointmentCountDto getCustomerWithAppointmentCount(Long customerId) {
        String sql = "{call GET_CUSTOMER_WITH_APPOINTMENT_COUNT(?, ?)}";

        try (Connection connection = dataSource.getConnection();
             CallableStatement statement = connection.prepareCall(sql)) {
            statement.setLong(1, customerId);
            statement.registerOutParameter(2, OracleTypes.CURSOR);
            statement.execute();

            try (ResultSet resultSet = (ResultSet) statement.getObject(2)) {
                if (resultSet.next()) {
                    CustomerAppointmentCountDto item = new CustomerAppointmentCountDto();
                    item.setCustomerId(resultSet.getLong("CUSTOMER_ID"));
                    item.setFullName(resultSet.getString("FULL_NAME"));
                    item.setEmail(resultSet.getString("EMAIL"));
                    item.setAppointmentCount(resultSet.getLong("APPOINTMENT_COUNT"));
                    return item;
                }
            }
        } catch (SQLException exception) {
            throw new RuntimeException("Failed to execute GET_CUSTOMER_WITH_APPOINTMENT_COUNT", exception);
        }

        throw new RuntimeException("Customer not found for procedure call: " + customerId);
    }

    public List<ServiceAnalyticsDto> getServiceAnalytics() {
        String sql = "{call GET_SERVICE_ANALYTICS(?)}";
        List<ServiceAnalyticsDto> results = new ArrayList<>();

        try (Connection connection = dataSource.getConnection();
             CallableStatement statement = connection.prepareCall(sql)) {
            statement.registerOutParameter(1, OracleTypes.CURSOR);
            statement.execute();

            try (ResultSet resultSet = (ResultSet) statement.getObject(1)) {
                while (resultSet.next()) {
                    ServiceAnalyticsDto item = new ServiceAnalyticsDto();
                    item.setServiceType(resultSet.getString("SERVICE_TYPE"));
                    item.setTotalBookings(resultSet.getLong("TOTAL_BOOKINGS"));
                    item.setCompletedBookings(resultSet.getLong("COMPLETED_BOOKINGS"));
                    item.setPendingBookings(resultSet.getLong("PENDING_BOOKINGS"));
                    BigDecimal averageCost = resultSet.getBigDecimal("AVERAGE_ESTIMATED_COST");
                    item.setAverageEstimatedCost(averageCost);
                    results.add(item);
                }
            }
        } catch (SQLException exception) {
            throw new RuntimeException("Failed to execute GET_SERVICE_ANALYTICS", exception);
        }

        return results;
    }
}
