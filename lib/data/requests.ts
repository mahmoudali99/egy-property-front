import type { Request } from "@/shared/types";
import { customer1Id, customer2Id, customer3Id } from "./customers";

export const requests: Request[] = [
  {
    id: "req-1",
    orderId: "ORD-2024-001",
    customerName: "Sarah Johnson",
    customerId: customer1Id,
    medicineName: "Ibuprofen 400mg",
    quantity: 60,
    stockStatus: "available",
    date: new Date(Date.now() - 1000 * 60 * 12),
    status: "pending",
  },
  {
    id: "req-2",
    orderId: "ORD-2024-002",
    customerName: "Emily Rodriguez",
    customerId: customer3Id,
    medicineName: "Vitamin D3 1000 IU",
    quantity: 1,
    stockStatus: "available",
    date: new Date(Date.now() - 1000 * 60 * 3),
    status: "pending",
  },
  {
    id: "req-3",
    orderId: "ORD-2024-003",
    customerName: "Michael Chen",
    customerId: customer2Id,
    medicineName: "Amoxicillin 500mg",
    quantity: 30,
    stockStatus: "available",
    date: new Date(Date.now() - 1000 * 60 * 60),
    status: "confirmed",
  },
];
