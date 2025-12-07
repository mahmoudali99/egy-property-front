import type { Customer } from "@/shared/types";

export const customer1Id = "c1-sarah-johnson";
export const customer2Id = "c2-michael-chen";
export const customer3Id = "c3-emily-rodriguez";

export const customers: Customer[] = [
  {
    id: customer1Id,
    name: "Sarah Johnson",
    phone: "+1 (555) 123-4567",
    orderStatus: "pending",
  },
  {
    id: customer2Id,
    name: "Michael Chen",
    phone: "+1 (555) 234-5678",
    orderStatus: "confirmed",
  },
  {
    id: customer3Id,
    name: "Emily Rodriguez",
    phone: "+1 (555) 345-6789",
    orderStatus: "pending",
  },
];
