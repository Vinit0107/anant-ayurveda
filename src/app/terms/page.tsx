import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: 'Terms of Service | Anant Ayurveda',
  description: 'Terms for using the Anant Ayurveda website.',
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      sections={[
        {
          heading: "About these terms",
          paragraphs: ["By using this website or placing an order, you agree to these Terms of Service, our Shipping Policy, Returns & Exchanges policy, and Privacy Policy. The website is operated by Anant Naturals (Kutir Udyog), selling under the Anant Ayurveda brand. Last updated: December 2026."],
        },
        {
          heading: "Products and pricing",
          paragraphs: ["We try to describe products, sizes, and prices accurately. Product images are for illustration; packaging and appearance may vary slightly. Prices are in Indian Rupees and include applicable taxes unless stated otherwise. Shipping is free on all orders. We may change prices or discontinue products at any time; the price charged is the price shown when you place your order.", "Our products are Ayurvedic-inspired personal-care products. They are not medicines and are not intended to diagnose, treat, cure, or prevent any disease. Please read the label and ingredients before use, do a patch test, and consult a qualified healthcare professional for medical concerns. Stop use if irritation occurs."],
        },
        {
          heading: "Orders and payment",
          paragraphs: ["Courier orders are confirmed only after successful online payment through our payment provider, Razorpay, and our acceptance of the order. For local delivery orders, you may instead choose cash on delivery and pay the full order amount in cash when your order is delivered; there is no extra COD fee. We may refuse or cancel an order, with a full refund of any amount paid, if a product is out of stock, pricing or product information was incorrect, payment is not authorised or cash is not paid on delivery, or we suspect fraud or misuse."],
        },
        {
          heading: "Delivery, returns, and refunds",
          paragraphs: ["Delivery timelines are described in our Shipping Policy. Returns, exchanges, cancellations, and refunds are described in our Returns & Exchanges policy."],
        },
        {
          heading: "Accounts",
          paragraphs: ["If you create an account, keep your login details confidential and ensure the information you provide is accurate. You are responsible for activity under your account. Tell us immediately if you suspect unauthorised use."],
        },
        {
          heading: "Acceptable use",
          paragraphs: ["You agree not to misuse this website, attempt unauthorised access, interfere with its operation, copy its content for commercial use without permission, or use it for unlawful purposes."],
        },
        {
          heading: "Intellectual property",
          paragraphs: ["The Anant Ayurveda name, logo, product names, text, and images on this website belong to Anant Naturals (Kutir Udyog) or its licensors and may not be used without permission."],
        },
        {
          heading: "Limitation of liability",
          paragraphs: ["To the extent permitted by law, our liability for any order is limited to the amount you paid for that order. Nothing in these terms limits liability that cannot be limited under applicable law, including consumer rights."],
        },
        {
          heading: "Governing law",
          paragraphs: ["These terms are governed by the laws of India. Courts in Bhavnagar, Gujarat will have jurisdiction, subject to applicable consumer-protection law."],
        },
        {
          heading: "Changes",
          paragraphs: ["We may update these terms from time to time. The updated version will be posted on this page with a new last-updated date and applies to orders placed after that date."],
        },
        {
          heading: "Contact",
          paragraphs: ["Anant Naturals (Kutir Udyog), 1 Silver Link, Hill Drive, Bhavnagar-364001, Gujarat, India. Phone/WhatsApp: +91 94273 37139. Email: vinitpathak16@gmail.com."],
        },
      ]}
    />
  );
}
