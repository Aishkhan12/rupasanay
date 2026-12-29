"use client";

import LegalContentPage from "@/components/landing/LegalContentPage";

export default function AgeVerificationPage() {
  return (
    <LegalContentPage
      title="Age Verification (आयु सत्यापन)"
      intro="The Age Verification of Rupa 999 (rupa999.com) is as follows:"
      sections={[
        {
          type: "section",
          heading: "Age Limit Information (Age Restriction):",
          body: "You must be 18 years of age or older to use our website. If you are under the age of 18, please close this website immediately. We do not allow any minor to use our services. Entering our site means that you confirm your age and you agree to comply with all applicable laws in your region.",
        },
        { type: "divider" },
        {
          type: "section",
          heading: "आयु सीमा सूचना :",
          body: "हमारी वेबसाइट का उपयोग करने के लिए आपकी आयु 18 वर्ष या उससे अधिक होनी चाहिए। यदि आपकी आयु 18 वर्ष से कम है, तो कृपया इस वेबसाइट को तुरंत बंद कर दें। हम किसी भी नाबालिग को अपनी सेवाओं का उपयोग करने की अनुमति नहीं देते। हमारी साइट पर आने का अर्थ है कि आप अपनी आयु की पुष्टि करते हैं और अपने क्षेत्र के लागू कानूनों का पालन करने के लिए सहमत हैं।",
        },
      ]}
    />
  );
}
