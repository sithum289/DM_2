// ============================================================
// Vehicle Service Management - MongoDB Schema & Validation
// ============================================================

// Use the database
use vehicle_nosql_db;

// ========== TECHNICIAN NOTES ===========
db.createCollection("technician_notes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["bookingId", "vehicleId", "technicianName", "noteContent"],
      properties: {
        bookingId:      { bsonType: "long",   description: "Oracle booking reference" },
        vehicleId:      { bsonType: "long",   description: "Oracle vehicle reference" },
        technicianId:   { bsonType: "long" },
        technicianName: { bsonType: "string", minLength: 2 },
        noteContent:    { bsonType: "string", minLength: 5 },
        createdAt:      { bsonType: "date" },
        photoUrls:      { bsonType: "array", items: { bsonType: "string" } },
        severity:       { bsonType: "string", enum: ["LOW","MEDIUM","HIGH","CRITICAL"] }
      }
    }
  }
});

// ========== SERVICE HISTORY ===========
db.createCollection("service_history", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["vehicleId", "serviceType", "serviceDate"],
      properties: {
        vehicleId:        { bsonType: "long" },
        bookingId:        { bsonType: "long" },
        serviceType:      { bsonType: "string" },
        serviceDate:      { bsonType: "date" },
        technicianName:   { bsonType: "string" },
        partsUsed: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["partId", "partName", "quantity"],
            properties: {
              partId:    { bsonType: "long" },
              partName:  { bsonType: "string" },
              quantity:  { bsonType: "int", minimum: 1 },
              unitCost:  { bsonType: "double", minimum: 0 }
            }
          }
        },
        serviceOutcome:     { bsonType: "string" },
        photoUrls:          { bsonType: "array", items: { bsonType: "string" } },
        mileageAtService:   { bsonType: "int", minimum: 0 }
      }
    }
  }
});

// ========== COMPLAINTS ===========
db.createCollection("complaints", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["customerId", "complaintTitle", "complaintDescription"],
      properties: {
        customerId:            { bsonType: "long" },
        bookingId:             { bsonType: "long" },
        complaintTitle:        { bsonType: "string", minLength: 5 },
        complaintDescription:  { bsonType: "string", minLength: 10 },
        status:                { bsonType: "string", enum: ["OPEN","IN_REVIEW","RESOLVED","CLOSED"] },
        submittedAt:           { bsonType: "date" },
        resolvedAt:            { bsonType: "date" },
        resolution:            { bsonType: "string" },
        photoUrls:             { bsonType: "array", items: { bsonType: "string" } },
        satisfactionRating:    { bsonType: "int", minimum: 1, maximum: 5 }
      }
    }
  }
});

// ========== DIAGNOSTIC DATA ===========
db.createCollection("diagnostic_data", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["vehicleId", "diagnosticDate", "overallCondition"],
      properties: {
        vehicleId:       { bsonType: "long" },
        bookingId:       { bsonType: "long" },
        diagnosticDate:  { bsonType: "date" },
        technicianName:  { bsonType: "string" },
        engineMetrics: {
          bsonType: "object",
          properties: {
            oilPressure:    { bsonType: "double" },
            coolantTemp:    { bsonType: "double" },
            rpm:            { bsonType: "int" },
            engineCondition: { bsonType: "string", enum: ["GOOD","FAIR","POOR","CRITICAL"] }
          }
        },
        brakeMetrics: {
          bsonType: "object",
          properties: {
            padThickness:   { bsonType: "double" },
            brakeFluid:     { bsonType: "string" },
            condition:      { bsonType: "string", enum: ["GOOD","FAIR","POOR","REPLACE"] }
          }
        },
        faultCodes:      { bsonType: "array", items: { bsonType: "string" } },
        overallCondition: { bsonType: "string", enum: ["EXCELLENT","GOOD","FAIR","POOR","CRITICAL"] },
        recommendations: { bsonType: "string" },
        photoUrls:       { bsonType: "array", items: { bsonType: "string" } }
      }
    }
  }
});

// ========== INDEXES ===========
db.technician_notes.createIndex({ bookingId: 1 });
db.technician_notes.createIndex({ vehicleId: 1 });
db.service_history.createIndex({ vehicleId: 1 });
db.service_history.createIndex({ serviceDate: -1 });
db.complaints.createIndex({ customerId: 1 });
db.complaints.createIndex({ status: 1 });
db.diagnostic_data.createIndex({ vehicleId: 1 });
db.diagnostic_data.createIndex({ diagnosticDate: -1 });

// ========== SAMPLE DATA ===========
db.technician_notes.insertMany([
  {
    bookingId: NumberLong(1),
    vehicleId: NumberLong(1),
    technicianId: NumberLong(101),
    technicianName: "Kamal Silva",
    noteContent: "Engine oil was very dark. Replaced with 5W-30 synthetic. Also noticed minor oil leak from valve cover gasket.",
    createdAt: new Date(),
    photoUrls: [],
    severity: "MEDIUM"
  },
  {
    bookingId: NumberLong(2),
    vehicleId: NumberLong(2),
    technicianId: NumberLong(102),
    technicianName: "Ravi Perera",
    noteContent: "Front brake pads worn to 2mm. Replaced both front and rear pads. Rotors in good condition.",
    createdAt: new Date(),
    photoUrls: [],
    severity: "HIGH"
  }
]);

db.service_history.insertMany([
  {
    vehicleId: NumberLong(1),
    bookingId: NumberLong(1),
    serviceType: "Oil Change",
    serviceDate: new Date(),
    technicianName: "Kamal Silva",
    partsUsed: [
      { partId: NumberLong(1), partName: "Engine Oil Filter", quantity: 1, unitCost: 12.50 }
    ],
    serviceOutcome: "Service completed successfully. Vehicle ready for pickup.",
    photoUrls: [],
    mileageAtService: 45000
  }
]);

db.complaints.insertMany([
  {
    customerId: NumberLong(1),
    bookingId: NumberLong(1),
    complaintTitle: "Oil leak after service",
    complaintDescription: "Noticed oil drops in parking spot after oil change service last week.",
    status: "IN_REVIEW",
    submittedAt: new Date(),
    photoUrls: [],
    satisfactionRating: 2
  }
]);

db.diagnostic_data.insertMany([
  {
    vehicleId: NumberLong(1),
    bookingId: NumberLong(1),
    diagnosticDate: new Date(),
    technicianName: "Kamal Silva",
    engineMetrics: {
      oilPressure: 45.2,
      coolantTemp: 92.5,
      rpm: 750,
      engineCondition: "GOOD"
    },
    brakeMetrics: {
      padThickness: 6.5,
      brakeFluid: "OK",
      condition: "GOOD"
    },
    faultCodes: [],
    overallCondition: "GOOD",
    recommendations: "Schedule next service in 5000km or 6 months.",
    photoUrls: []
  }
]);
