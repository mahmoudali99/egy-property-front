import type { Message } from "@/shared/types";
import { customer1Id, customer2Id, customer3Id } from "./customers";

export const messages: Message[] = [
  {
    id: "m1-1",
    customerId: customer1Id,
    content: "Hi, I need to refill my prescription for Ibuprofen 400mg.",
    sender: "customer",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
  },
  {
    id: "m1-2",
    customerId: customer1Id,
    content:
      "Hello Sarah! I can help you with that. Let me check our inventory for Ibuprofen 400mg. How many tablets would you like?",
    sender: "ai",
    timestamp: new Date(Date.now() - 1000 * 60 * 14),
  },
  {
    id: "m1-3",
    customerId: customer1Id,
    content: "I need 60 tablets please.",
    sender: "customer",
    timestamp: new Date(Date.now() - 1000 * 60 * 13),
  },
  {
    id: "m1-4",
    customerId: customer1Id,
    content:
      "Perfect! I've found Ibuprofen 400mg in stock. The total will be EGP 12.99 for 60 tablets. I'm creating an order request for pharmacist approval. You'll receive confirmation shortly.",
    sender: "ai",
    timestamp: new Date(Date.now() - 1000 * 60 * 12),
  },
  {
    id: "m2-1",
    customerId: customer2Id,
    content: "Is my order for Amoxicillin ready for pickup?",
    sender: "customer",
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: "m2-2",
    customerId: customer2Id,
    content:
      "Yes, Michael! Your Amoxicillin order has been approved and is ready for pickup. You can collect it from our pharmacy during business hours (9 AM - 6 PM).",
    sender: "ai",
    timestamp: new Date(Date.now() - 1000 * 60 * 29),
  },
  {
    id: "m2-3",
    customerId: customer2Id,
    content: "Great! I'll come by around 2 PM today.",
    sender: "customer",
    timestamp: new Date(Date.now() - 1000 * 60 * 28),
  },
  {
    id: "m3-1",
    customerId: customer3Id,
    content: "Do you have Vitamin D3 supplements in stock?",
    sender: "customer",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
  },
  {
    id: "m3-2",
    customerId: customer3Id,
    content:
      "Yes, Emily! We have Vitamin D3 1000 IU in stock. Each bottle contains 100 capsules for EGP 15.99. Would you like to place an order?",
    sender: "ai",
    timestamp: new Date(Date.now() - 1000 * 60 * 4),
  },
];

export function getMessagesByCustomer(customerId: string) {
  return messages
    .filter((msg) => msg.customerId === customerId)
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}
