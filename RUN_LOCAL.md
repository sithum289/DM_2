# Local Run Guide

## 1. Start MongoDB
If MongoDB is installed as a Windows service:

```powershell
Get-Service MongoDB
Start-Service MongoDB
```

If it is not installed as a service, start it with your local `mongod.exe`.

## 2. Prepare Oracle
Open SQL*Plus and connect to your Oracle PDB:

```powershell
sqlplus VEHICLE_SERVICE/SYSTEM@localhost:1521/XEPDB1
```

Then run the schema file:

```sql
@C:/Users/sa/Desktop/New folder (3)/backend/src/main/resources/db/oracle_schema.sql
```

If your Oracle username/password/service name is different, set these before starting Spring Boot:

```powershell
$env:ORACLE_URL='jdbc:oracle:thin:@localhost:1521/XEPDB1'
$env:ORACLE_USERNAME='VEHICLE_SERVICE'
$env:ORACLE_PASSWORD='SYSTEM'
$env:MONGODB_URI='mongodb://localhost:27017/Vehicle_Service'
```

## 3. Start Backend
From `C:\Users\sa\Desktop\New folder (3)\backend`:

```powershell
mvn spring-boot:run
```

Backend should start on `http://localhost:8080`.

## 4. Start Frontend
From `C:\Users\sa\Desktop\New folder (3)\frontend`:

```powershell
npm.cmd start
```

Frontend should start on `http://localhost:3000`.

## 5. Oracle CRUD Checks
Create a customer:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/customers' -Form @{
  customer = '{"fullName":"Test Customer","email":"test.customer@example.com","phone":"0771234567","address":"Colombo"}'
}
```

Read customers:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/customers'
```

Create a vehicle for customer `1`:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/vehicles' -Form @{
  vehicle = '{"customerId":1,"make":"Toyota","model":"Corolla","year":2022,"color":"White","licensePlate":"CAR1234","vin":"JTDBR32E720123456","mileage":15000}'
}
```

Read vehicles:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/vehicles'
```

Create a booking:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/bookings' -ContentType 'application/json' -Body '{"customerId":1,"vehicleId":1,"serviceType":"Oil Change","scheduledDate":"2026-03-13T10:00:00","status":"PENDING","technicianName":"Alex","estimatedCost":50,"notes":"Quick service"}'
```

Read bookings:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/bookings'
```

Create a spare part:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/spare-parts' -Form @{
  part = '{"partName":"Air Filter","partNumber":"AF100","category":"Engine","unitPrice":25.5,"stockQuantity":20,"reorderLevel":5,"supplierName":"Auto Hub"}'
}
```

Read spare parts:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/spare-parts'
```

## 6. MongoDB CRUD Checks
Create technician note:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/mongo/technician-notes' -ContentType 'application/json' -Body '{"bookingId":1,"vehicleId":1,"technicianId":101,"technicianName":"Alex","noteContent":"Brake pads are worn","severity":"HIGH","photoUrls":[]}'
```

Read technician notes:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/mongo/technician-notes'
```

Create service history:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/mongo/service-history' -ContentType 'application/json' -Body '{"vehicleId":1,"bookingId":1,"serviceType":"Oil Change","technicianName":"Alex","serviceOutcome":"Completed","partsUsed":[],"photoUrls":[],"mileageAtService":15000}'
```

Read service history:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/mongo/service-history?vehicleId=1'
```

Create complaint:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/mongo/complaints' -ContentType 'application/json' -Body '{"customerId":1,"bookingId":1,"complaintTitle":"Noise after service","complaintDescription":"Strange sound after pickup","status":"OPEN","photoUrls":[]}'
```

Read complaints:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/mongo/complaints?customerId=1'
```

Create diagnostic data:

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/mongo/diagnostics' -ContentType 'application/json' -Body '{"vehicleId":1,"bookingId":1,"technicianName":"Alex","engineMetrics":{"temperature":90},"brakeMetrics":{"padLife":"30%"},"transmissionMetrics":{"status":"OK"},"faultCodes":["P0420"],"overallCondition":"Needs attention","recommendations":"Replace pads soon","photoUrls":[]}'
```

Read diagnostics:

```powershell
Invoke-RestMethod -Method Get -Uri 'http://localhost:8080/api/mongo/diagnostics?vehicleId=1'
```

## 7. What to expect
- Oracle data should appear in `/api/customers`, `/api/vehicles`, `/api/bookings`, and `/api/spare-parts`.
- Mongo data should appear in `/api/mongo/technician-notes`, `/api/mongo/service-history`, `/api/mongo/complaints`, and `/api/mongo/diagnostics`.
- Frontend admin pages should now use the corrected field names and routes.
