import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: 'Returns & Exchanges | Anant Ayurveda',
  description: 'Returns and replacement information for Anant Ayurveda orders.',
};

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns & Exchanges"
      sections={[
        {
          heading: "What can be returned",
          paragraphs: ["You may request a return or exchange within 7 days of delivery if the item you received is damaged, defective, expired, or different from what you ordered.", "For hygiene and safety reasons, opened or used personal-care products cannot be returned or exchanged, except where the product is damaged, defective, expired, or wrongly delivered.", "We do not accept returns for change of mind, dislike of fragrance or texture, or results differing from expectations. Our products are personal-care products and are not intended to diagnose, treat, cure, or prevent any disease."],
        },
        {
          heading: "How to request a return",
          paragraphs: ["Contact us within 7 days of delivery on WhatsApp at +91 94273 37139 or email vinitpathak16@gmail.com with your order details and clear photos of the item and packaging. We will confirm whether the item needs to be sent back and share the return address and instructions. Please do not send items back without confirmation."],
        },
        {
          heading: "Exchanges",
          paragraphs: ["Where an exchange is approved and the replacement is in stock, we will dispatch the replacement after receiving and checking the returned item, or after approving a damaged or wrong-item claim where return is not required. If the replacement is out of stock, we will offer a refund instead."],
        },
        {
          heading: "Refunds",
          paragraphs: ["Approved refunds are made to the original payment method within 5-7 business days after we receive and check the returned item, or after a claim is approved without return. Your bank or payment provider may take additional time to reflect the amount."],
        },
        {
          heading: "Cancellations",
          paragraphs: ["You may cancel an order free of charge before it is dispatched by contacting us. Once dispatched, an order cannot be cancelled; it will be handled under this Returns & Exchanges policy."],
        },
        {
          heading: "Contact",
          paragraphs: ["Anant Naturals (Kutir Udyog), 1 Silver Link, Hill Drive, Bhavnagar-364001, Gujarat, India. Phone/WhatsApp: +91 94273 37139. Email: vinitpathak16@gmail.com."],
        },
      ]}
    />
  );
}
