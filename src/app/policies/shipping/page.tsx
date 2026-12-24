import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: 'Shipping Policy | Anant Ayurveda',
  description: 'Shipping information for Anant Ayurveda orders.',
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPage
      title="Shipping Policy"
      sections={[
        {
          heading: "Where we deliver",
          paragraphs: ["We ship across India, subject to courier serviceability of your PIN code. If your PIN code is not serviceable, we will contact you and refund your payment in full."],
        },
        {
          heading: "Dispatch and delivery time",
          paragraphs: ["Orders are usually dispatched within 1-2 business days of order confirmation. Delivery is estimated at 4-7 business days after dispatch, depending on your location. These are estimates, not guarantees; delays can occur due to courier, weather, or local conditions. We will share tracking details once your order is dispatched, where available. Cash on delivery is available for local delivery orders only, with no extra COD fee — please keep the order amount ready in cash at delivery. Courier orders must be paid online through Razorpay."],
        },
        {
          heading: "Shipping charges",
          paragraphs: ["Shipping is free on all orders. No shipping charge is added at checkout."],
        },
        {
          heading: "Incorrect address and failed delivery",
          paragraphs: ["Please check your delivery address and phone number carefully at checkout. If a delivery fails because of an incorrect address, unavailable recipient, or refusal to accept, re-delivery may attract an additional shipping charge."],
        },
        {
          heading: "Damaged parcels",
          paragraphs: ["If your parcel arrives visibly damaged, please photograph it before opening and contact us on WhatsApp at +91 94273 37139 or email vinitpathak16@gmail.com within 48 hours of delivery so we can help under our Returns & Exchanges policy."],
        },
        {
          heading: "Contact",
          paragraphs: ["Anant Naturals (Kutir Udyog), 1 Silver Link, Hill Drive, Bhavnagar-364001, Gujarat, India. Phone/WhatsApp: +91 94273 37139. Email: vinitpathak16@gmail.com."],
        },
      ]}
    />
  );
}
