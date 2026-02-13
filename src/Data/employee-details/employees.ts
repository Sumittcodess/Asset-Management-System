export type Employee = {
  id: string
  name: string
  initials: string
  role: string
  level: string
  dept: string
  email: string
  phone: string
  status: "present" | "active" | "on-leave" | "absent" | "late"
  color: string
}

// Construction Company Staff Data
export const globalEmployees: Employee[] = [
  { 
    id: "CON001", 
    name: "Rajesh Kumar", 
    initials: "RK", 
    role: "Senior Civil Engineer", 
    level: "Senior", 
    dept: "Civil", 
    email: "rajesh.k@buildcorp.com", 
    phone: "+91 98765 43210", 
    status: "present", 
    color: "bg-orange-600" 
  },
  { 
    id: "CON002", 
    name: "Amit Singh", 
    initials: "AS", 
    role: "Site Supervisor", 
    level: "Mid-Level", 
    dept: "Site Operations", 
    email: "amit.s@buildcorp.com", 
    phone: "+91 98765 43211", 
    status: "present", 
    color: "bg-blue-600" 
  },
  { 
    id: "CON003", 
    name: "Priya Sharma", 
    initials: "PS", 
    role: "Architect", 
    level: "Senior", 
    dept: "Design & Planning", 
    email: "priya.s@buildcorp.com", 
    phone: "+91 98765 43212", 
    status: "present", 
    color: "bg-purple-600" 
  },
  { 
    id: "CON004", 
    name: "Vikram Malhotra", 
    initials: "VM", 
    role: "Safety Officer", 
    level: "Lead", 
    dept: "Safety", 
    email: "vikram.m@buildcorp.com", 
    phone: "+91 98765 43213", 
    status: "on-leave", 
    color: "bg-red-600" 
  },
  { 
    id: "CON005", 
    name: "Suresh Patel", 
    initials: "SP", 
    role: "Head Foreman", 
    level: "Senior", 
    dept: "Labor Management", 
    email: "suresh.p@buildcorp.com", 
    phone: "+91 98765 43214", 
    status: "present", 
    color: "bg-yellow-600" 
  },
  { 
    id: "CON006", 
    name: "Abdul Khan", 
    initials: "AK", 
    role: "Electrician Lead", 
    level: "Mid-Level", 
    dept: "MEP (Mechanical, Electrical, Plumbing)", 
    email: "abdul.k@buildcorp.com", 
    phone: "+91 98765 43215", 
    status: "present", 
    color: "bg-cyan-600" 
  },
  { 
    id: "CON007", 
    name: "John D'souza", 
    initials: "JD", 
    role: "Project Manager", 
    level: "Manager", 
    dept: "Management", 
    email: "john.d@buildcorp.com", 
    phone: "+91 98765 43216", 
    status: "late", 
    color: "bg-slate-700" 
  },
  { 
    id: "CON008", 
    name: "Manoj Tiwari", 
    initials: "MT", 
    role: "Heavy Machinery Operator", 
    level: "Junior", 
    dept: "Logistics", 
    email: "manoj.t@buildcorp.com", 
    phone: "+91 98765 43217", 
    status: "present", 
    color: "bg-stone-600" 
  },
  { 
    id: "CON009", 
    name: "Rohan Gupta", 
    initials: "RG", 
    role: "Quantity Surveyor", 
    level: "Mid-Level", 
    dept: "Finance & Accounts", 
    email: "rohan.g@buildcorp.com", 
    phone: "+91 98765 43218", 
    status: "absent", 
    color: "bg-green-600" 
  },
  { 
    id: "CON010", 
    name: "Anita Desai", 
    initials: "AD", 
    role: "Procurement Manager", 
    level: "Manager", 
    dept: "Procurement", 
    email: "anita.d@buildcorp.com", 
    phone: "+91 98765 43219", 
    status: "present", 
    color: "bg-pink-600" 
  }
]