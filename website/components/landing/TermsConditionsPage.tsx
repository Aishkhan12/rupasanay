"use client";

import LegalContentPage from "@/components/landing/LegalContentPage";

export default function TermsConditionsPage() {
  return (
    <LegalContentPage
      title="Terms & Conditions (नियम और शर्तें)"
      intro="Terms & Conditions of Rupa 999 (rupa999.com) is as follows:"
      sections={[
        {
          type: "section",
          heading: "1. Acceptance:",
          body: "By accessing and using Rupa 999 (rupa999.com), you agree to be bound by these Terms & Conditions. If you do not agree, please stop using this website immediately.",
        },
        {
          type: "section",
          heading: "2. Eligibility:",
          body: "You confirm that you are at least 18 years of age. It is the user's responsibility to verify the legal status of betting or gambling in their local jurisdiction before using this website.",
        },
        {
          type: "section",
          heading: "3. Risk Warning:",
          body: "Games and results shown on this website involve high risk and may result in financial loss. This website is provided for information and entertainment. We are not responsible for any loss arising from use of the platform.",
        },
        {
          type: "section",
          heading: "4. Intellectual Property:",
          body: "All data, graphics, logos, charts, and text on this website are the property of Rupa 999. Copying, republishing, or distributing site content without permission is not allowed.",
        },
        {
          type: "section",
          heading: "5. Amendments:",
          body: "We reserve the right to modify or update these terms at any time without prior notice. Continued use of the website means you accept the updated terms.",
        },
        { type: "divider" },
        {
          type: "section",
          heading: "1. स्वीकृति (Acceptance):",
          body: "Rupa 999 (rupa999.com) का उपयोग करके आप इन नियमों और शर्तों से सहमत होते हैं। यदि आप सहमत नहीं हैं, तो कृपया इस वेबसाइट का उपयोग तुरंत बंद कर दें।",
        },
        {
          type: "section",
          heading: "2. उपयोग की पात्रता (Eligibility):",
          body: "आप पुष्टि करते हैं कि आपकी आयु 18 वर्ष या उससे अधिक है। इस वेबसाइट का उपयोग करने से पहले अपने क्षेत्र में सट्टा या गैंबलिंग की कानूनी स्थिति जाँचना उपयोगकर्ता की जिम्मेदारी है।",
        },
        {
          type: "section",
          heading: "3. जोखिम की चेतावनी (Risk Warning):",
          body: "इस वेबसाइट पर दिखने वाले गेम और परिणाम उच्च जोखिम वाले हैं और आर्थिक नुकसान हो सकता है। यह वेबसाइट केवल जानकारी और मनोरंजन के लिए है। प्लेटफ़ॉर्म के उपयोग से होने वाले किसी भी नुकसान के लिए हम जिम्मेदार नहीं हैं।",
        },
        {
          type: "section",
          heading: "4. बौद्धिक संपदा (Intellectual Property):",
          body: "इस वेबसाइट का सारा डेटा, ग्राफिक्स, लोगो, चार्ट और टेक्स्ट Rupa 999 की संपत्ति है। बिना अनुमति के कॉपी, पुनर्प्रकाशन या वितरण की अनुमति नहीं है।",
        },
        {
          type: "section",
          heading: "5. संशोधन (Amendments):",
          body: "हम बिना पूर्व सूचना के इन नियमों को किसी भी समय बदल या अपडेट कर सकते हैं। वेबसाइट का लगातार उपयोग अपडेटेड नियमों की स्वीकृति माना जाएगा।",
        },
      ]}
    />
  );
}
