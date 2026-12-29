"use client";

import LegalContentPage from "@/components/landing/LegalContentPage";

export default function PrivacyPolicyPage() {
  return (
    <LegalContentPage
      title="Privacy Policy (प्राइवेसी पॉलिसी)"
      intro="The privacy policy of Rupa 999 (rupa999.com) is as follows:"
      sections={[
        {
          type: "section",
          heading: "1. Data Security and Privacy",
          body: "We do not ask our visitors for sensitive documents such as Aadhaar card details. Information needed to use this platform (such as name and mobile number) is collected only to operate your account, provide support, and keep your data secure. We do not sell personal information to third parties.",
        },
        {
          type: "section",
          heading: "2. About Web Cookies",
          body: "We may use cookies to improve the user experience on our site. These cookies are stored in your browser but do not track your personal information. You can disable cookies through your browser settings if you wish.",
        },
        {
          type: "section",
          heading: "3. Advertisements and External Links",
          body: "Our website may feature links to select third-party advertisements or external applications. Clicking on these links and using such apps is entirely your personal decision. We are in no way responsible for the content or services of those external websites or apps.",
        },
      ]}
    />
  );
}
