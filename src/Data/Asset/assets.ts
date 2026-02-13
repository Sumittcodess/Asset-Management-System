export type Asset = {
  id: string
  name: string
  category: "Heavy Machinery" | "Tools" | "Vehicles" | "Safety Gear" | "Electronics"
  status: "Available" | "In Use" | "Maintenance" | "Retired"
  siteLocation: string
  assignedTo: string | null // Employee Name
  assignedDate: string | null
  purchaseDate: string
}

export const globalAssets: Asset[] = [
  // --- HEAVY MACHINERY ---
  { id: "AST-001", name: "JCB 3DX Excavator", category: "Heavy Machinery", status: "In Use", siteLocation: "Site A - Downtown", assignedTo: "Rajesh Kumar", assignedDate: "2024-01-10", purchaseDate: "2023-05-12" },
  { id: "AST-004", name: "Concrete Mixer Large", category: "Heavy Machinery", status: "In Use", siteLocation: "Site B - Highway", assignedTo: "Suresh Patel", assignedDate: "2023-09-05", purchaseDate: "2023-08-30" },
  { id: "AST-010", name: "Tower Crane 50m", category: "Heavy Machinery", status: "Maintenance", siteLocation: "Site A - Downtown", assignedTo: null, assignedDate: null, purchaseDate: "2022-03-15" },
  { id: "AST-016", name: "Komatsu Bulldozer D155", category: "Heavy Machinery", status: "Available", siteLocation: "Site C - Industrial Park", assignedTo: null, assignedDate: null, purchaseDate: "2021-08-20" },
  { id: "AST-017", name: "Volvo Articulated Hauler", category: "Heavy Machinery", status: "In Use", siteLocation: "Site B - Highway", assignedTo: "Manoj Tiwari", assignedDate: "2024-02-15", purchaseDate: "2022-11-05" },
  { id: "AST-018", name: "Bobcat Skid Steer Loader", category: "Heavy Machinery", status: "Available", siteLocation: "Warehouse", assignedTo: null, assignedDate: null, purchaseDate: "2023-04-10" },
  { id: "AST-019", name: "Road Roller Dynapac", category: "Heavy Machinery", status: "In Use", siteLocation: "Site B - Highway", assignedTo: "Amit Singh", assignedDate: "2024-03-01", purchaseDate: "2020-12-12" },
  { id: "AST-020", name: "Hydraulic Pile Driver", category: "Heavy Machinery", status: "Retired", siteLocation: "Yard 2", assignedTo: null, assignedDate: null, purchaseDate: "2015-06-20" },
  { id: "AST-021", name: "Hitachi Excavator ZX200", category: "Heavy Machinery", status: "Maintenance", siteLocation: "Workshop", assignedTo: null, assignedDate: null, purchaseDate: "2019-09-18" },
  { id: "AST-022", name: "Asphalt Paver", category: "Heavy Machinery", status: "Available", siteLocation: "Site B - Highway", assignedTo: null, assignedDate: null, purchaseDate: "2023-01-25" },

  // --- VEHICLES ---
  { id: "AST-002", name: "Caterpillar Dump Truck", category: "Vehicles", status: "Maintenance", siteLocation: "Workshop", assignedTo: null, assignedDate: null, purchaseDate: "2022-11-20" },
  { id: "AST-006", name: "Pickup Truck 4x4 (Ford)", category: "Vehicles", status: "Available", siteLocation: "HQ Parking", assignedTo: null, assignedDate: null, purchaseDate: "2021-06-15" },
  { id: "AST-012", name: "Forklift Toyota 3T", category: "Vehicles", status: "Available", siteLocation: "Warehouse", assignedTo: null, assignedDate: null, purchaseDate: "2023-01-10" },
  { id: "AST-023", name: "Water Tanker 10KL", category: "Vehicles", status: "In Use", siteLocation: "Site A - Downtown", assignedTo: "Rohan Gupta", assignedDate: "2024-02-20", purchaseDate: "2020-05-30" },
  { id: "AST-024", name: "Flatbed Truck", category: "Vehicles", status: "In Use", siteLocation: "Logistics Route", assignedTo: "Abdul Khan", assignedDate: "2024-01-05", purchaseDate: "2019-11-15" },
  { id: "AST-025", name: "Staff Bus (30 Seater)", category: "Vehicles", status: "Available", siteLocation: "HQ Parking", assignedTo: null, assignedDate: null, purchaseDate: "2018-08-10" },
  { id: "AST-026", name: "Mobile Crane Truck", category: "Vehicles", status: "In Use", siteLocation: "Site C - Industrial Park", assignedTo: "Suresh Patel", assignedDate: "2024-03-10", purchaseDate: "2022-07-22" },
  { id: "AST-027", name: "Mahindra Bolero Camper", category: "Vehicles", status: "Available", siteLocation: "Site B - Highway", assignedTo: null, assignedDate: null, purchaseDate: "2023-03-14" },

  // --- TOOLS ---
  { id: "AST-003", name: "Hilti Hammer Drill", category: "Tools", status: "Available", siteLocation: "Warehouse", assignedTo: null, assignedDate: null, purchaseDate: "2024-01-15" },
  { id: "AST-007", name: "Bosch Angle Grinder", category: "Tools", status: "Available", siteLocation: "Site A - Store", assignedTo: null, assignedDate: null, purchaseDate: "2024-02-01" },
  { id: "AST-008", name: "Digital Theodolite", category: "Tools", status: "In Use", siteLocation: "Site B - Highway", assignedTo: "Priya Sharma", assignedDate: "2024-03-01", purchaseDate: "2023-11-12" },
  { id: "AST-009", name: "Laser Level Kit", category: "Tools", status: "Available", siteLocation: "HQ Store", assignedTo: null, assignedDate: null, purchaseDate: "2024-01-20" },
  { id: "AST-013", name: "Jackhammer Heavy", category: "Tools", status: "Maintenance", siteLocation: "Workshop", assignedTo: null, assignedDate: null, purchaseDate: "2022-08-05" },
  { id: "AST-014", name: "Welding Machine Inverter", category: "Tools", status: "Available", siteLocation: "Site B - Store", assignedTo: null, assignedDate: null, purchaseDate: "2023-06-18" },
  { id: "AST-028", name: "Portable Generator 5kVA", category: "Tools", status: "In Use", siteLocation: "Site C - Industrial Park", assignedTo: "Frank Miller", assignedDate: "2024-02-28", purchaseDate: "2023-09-10" },
  { id: "AST-029", name: "Air Compressor 100L", category: "Tools", status: "Available", siteLocation: "Warehouse", assignedTo: null, assignedDate: null, purchaseDate: "2022-04-25" },
  { id: "AST-030", name: "Chain Block 5 Ton", category: "Tools", status: "In Use", siteLocation: "Site A - Downtown", assignedTo: "Manoj Tiwari", assignedDate: "2024-01-15", purchaseDate: "2021-12-05" },
  { id: "AST-031", name: "Circular Saw (Makita)", category: "Tools", status: "In Use", siteLocation: "Site A - Downtown", assignedTo: "Abdul Khan", assignedDate: "2024-03-05", purchaseDate: "2023-10-30" },
  { id: "AST-032", name: "Concrete Vibrator", category: "Tools", status: "Available", siteLocation: "Site B - Store", assignedTo: null, assignedDate: null, purchaseDate: "2023-02-18" },
  { id: "AST-033", name: "Rebar Cutter", category: "Tools", status: "In Use", siteLocation: "Site C - Industrial Park", assignedTo: "Suresh Patel", assignedDate: "2024-02-10", purchaseDate: "2022-09-15" },
  { id: "AST-034", name: "Industrial Vacuum Cleaner", category: "Tools", status: "Maintenance", siteLocation: "Workshop", assignedTo: null, assignedDate: null, purchaseDate: "2021-03-20" },

  // --- SAFETY GEAR ---
  { id: "AST-005", name: "Safety Harness Set (x50)", category: "Safety Gear", status: "In Use", siteLocation: "Site A - Downtown", assignedTo: "Vikram Malhotra", assignedDate: "2024-02-12", purchaseDate: "2024-02-10" },
  { id: "AST-011", name: "Gas Detector Unit", category: "Safety Gear", status: "Available", siteLocation: "Safety Office", assignedTo: null, assignedDate: null, purchaseDate: "2023-12-05" },
  { id: "AST-035", name: "Fire Extinguisher CO2 (x10)", category: "Safety Gear", status: "Available", siteLocation: "HQ Store", assignedTo: null, assignedDate: null, purchaseDate: "2024-01-05" },
  { id: "AST-036", name: "First Aid Trauma Kit", category: "Safety Gear", status: "In Use", siteLocation: "Site B - Highway", assignedTo: "Vikram Malhotra", assignedDate: "2023-11-20", purchaseDate: "2023-11-15" },
  { id: "AST-037", name: "Noise Cancelling Earmuffs (Box)", category: "Safety Gear", status: "Available", siteLocation: "Warehouse", assignedTo: null, assignedDate: null, purchaseDate: "2023-05-20" },
  { id: "AST-038", name: "High Visibility Vests (x100)", category: "Safety Gear", status: "In Use", siteLocation: "Site C - Industrial Park", assignedTo: "Vikram Malhotra", assignedDate: "2024-01-10", purchaseDate: "2023-12-25" },
  { id: "AST-039", name: "Safety Boots Bulk (Size 9-10)", category: "Safety Gear", status: "Available", siteLocation: "Warehouse", assignedTo: null, assignedDate: null, purchaseDate: "2024-02-15" },

  // --- ELECTRONICS ---
  { id: "AST-015", name: "Site Tablet (iPad Pro)", category: "Electronics", status: "In Use", siteLocation: "Site A - Office", assignedTo: "Rajesh Kumar", assignedDate: "2024-01-15", purchaseDate: "2023-10-10" },
  { id: "AST-040", name: "DJI Mavic 3 Enterprise Drone", category: "Electronics", status: "Available", siteLocation: "HQ Office", assignedTo: null, assignedDate: null, purchaseDate: "2024-01-05" },
  { id: "AST-041", name: "Walkie Talkie Set (Motorola)", category: "Electronics", status: "In Use", siteLocation: "Site B - Highway", assignedTo: "Suresh Patel", assignedDate: "2023-12-01", purchaseDate: "2023-08-20" },
  { id: "AST-042", name: "Laser Distance Meter (Leica)", category: "Electronics", status: "Available", siteLocation: "Site A - Office", assignedTo: null, assignedDate: null, purchaseDate: "2023-06-15" },
  { id: "AST-043", name: "Rugged Laptop (Dell Latitude)", category: "Electronics", status: "In Use", siteLocation: "Site C - Office", assignedTo: "John D'souza", assignedDate: "2024-02-01", purchaseDate: "2023-09-30" },
  { id: "AST-044", name: "CCTV Camera Unit (Solar)", category: "Electronics", status: "In Use", siteLocation: "Site A - Perimeter", assignedTo: "Vikram Malhotra", assignedDate: "2024-01-20", purchaseDate: "2023-11-10" },
  { id: "AST-045", name: "Thermal Imaging Camera", category: "Electronics", status: "Available", siteLocation: "Safety Office", assignedTo: null, assignedDate: null, purchaseDate: "2023-12-15" },
]