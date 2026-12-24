import type { Metadata } from 'next';
import PolicyPage from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: 'Privacy Policy | Anant Ayurveda',
  description: 'Privacy information for Anant Ayurveda.',
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      sections={[
        {
          heading: "Who we are",
          paragraphs: ["This website is operated by Anant Naturals (Kutir Udyog), selling personal-care products under the Anant Ayurveda brand, at 1 Silver Link, Hill Drive, Bhavnagar-364001, Gujarat, India."],
        },
        {
          heading: "Information we collect",
          paragraphs: ["When you create an account, place an order, or contact us, we collect information such as your name, email address, phone number, delivery address, order details, and messages you send us. Online payment is processed by Razorpay; we do not collect or store your full card, UPI, or bank credentials on this website. For local cash-on-delivery orders we record the amount due and whether cash was collected. We may also collect basic technical information such as device and browser type and pages visited, through cookies or analytics, to keep the site working and understand usage."],
        },
        {
          heading: "How we use information",
          paragraphs: ["We use your information to process and deliver orders, provide order updates and customer support, prevent fraud and misuse, comply with legal and tax requirements, and improve our products and website. We do not sell your personal information."],
        },
        {
          heading: "Sharing information",
          paragraphs: ["We share only the information needed with service providers who help us run the store, such as payment processing (Razorpay), delivery and courier partners, and website hosting and analytics providers. We may disclose information where required by law or to protect our legal rights."],
        },
        {
          heading: "Retention and security",
          paragraphs: ["We keep order and account information for as long as needed to fulfil orders, provide support, and meet legal, accounting, and tax obligations. We use reasonable technical and organisational measures to protect your information, but no online system is completely secure."],
        },
        {
          heading: "Your choices",
          paragraphs: ["You may contact us to access, correct, or request deletion of your personal information, subject to legal and accounting retention requirements. You may also ask us to stop marketing messages at any time; order-related messages will still be sent for orders you place."],
        },
        {
          heading: "Children",
          paragraphs: ["This website is intended for adults. If you believe a child has provided personal information to us, contact us and we will delete it."],
        },
        {
          heading: "Changes",
          paragraphs: ["We may update this policy from time to time. The updated version will be posted on this page with a new last-updated date."],
        },
        {
          heading: "Contact and grievances",
          paragraphs: ["For privacy questions or grievances, contact: Anant Naturals (Kutir Udyog), 1 Silver Link, Hill Drive, Bhavnagar-364001, Gujarat, India. Phone/WhatsApp: +91 94273 37139. Email: vinitpathak16@gmail.com. We aim to acknowledge grievances within 48 hours and resolve them within 30 days."],
        },
      ]}
    />
  );
}
