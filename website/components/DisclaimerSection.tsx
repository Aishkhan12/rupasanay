"use client";

import { Box, Container, Typography } from "@mui/material";

const TITLE_COLOR = "#1a237e";
const ACCENT_COLOR = "#FD8D14";
const BODY_COLOR = "#2d2d2d";

export default function DisclaimerSection() {
  return (
    <Box
      component="section"
      id="disclaimer"
      sx={{
        background: "linear-gradient(135deg, #fff6e8 0%, #ffebee 55%, #e8eaf6 100%)",
        py: { xs: 4, sm: 5, md: 6 },
        px: { xs: 2, sm: 3 },
        borderTop: "1px solid rgba(26, 35, 126, 0.08)",
        borderBottom: "1px solid rgba(26, 35, 126, 0.08)",
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 0, sm: 2, md: 3 } }}>
        <Typography
          component="h2"
          sx={{
            fontWeight: 900,
            fontStyle: "italic",
            fontSize: { xs: "1.15rem", sm: "1.4rem", md: "1.65rem", lg: "1.85rem" },
            color: TITLE_COLOR,
            mb: { xs: 1.5, md: 2 },
            lineHeight: 1.3,
          }}
        >
          !! DISCLAIMER !!
        </Typography>

        <Typography
          sx={{
            fontStyle: "italic",
            color: BODY_COLOR,
            fontSize: { xs: "0.82rem", sm: "0.92rem", md: "1rem" },
            lineHeight: { xs: 1.75, md: 1.9 },
            mb: { xs: 1.5, md: 2 },
          }}
        >
          यह वेबसाइट केवल मनोरंजन और सूचना के उद्देश्य से बनाई गई है। हम किसी भी अवैध
          सट्टा मटका व्यवसाय से नहीं जुड़े हैं। यहाँ दिखाए गए सभी परिणाम इंटरनेट पर उपलब्ध
          डेटा पर आधारित हैं। इस प्लेटफॉर्म पर दिखाए गए सभी नंबर, चार्ट और अनुमान
          अंकगणितीय एल्गोरिदम और आर्टिफिशियल इंटेलिजेंस (AI) द्वारा तैयार किए गए हैं। हम
          ऑनलाइन जुआ (Gambling), सट्टेबाजी, मनी लॉन्ड्रिंग या किसी भी अन्य प्रकार की अवैध
          गतिविधियों को बढ़ावा नहीं देते और ना ही समर्थन करते हैं। किसी भी धन लाभ या हानि
          के लिए हम जिम्मेदार नहीं है।
        </Typography>

        <Typography
          sx={{
            fontWeight: 800,
            fontStyle: "italic",
            color: ACCENT_COLOR,
            fontSize: { xs: "0.95rem", sm: "1.05rem", md: "1.15rem" },
            mb: { xs: 1.5, md: 2 },
          }}
        >
          (rupa999.com)
        </Typography>

        <Typography
          sx={{
            fontStyle: "italic",
            color: BODY_COLOR,
            fontSize: { xs: "0.82rem", sm: "0.92rem", md: "1rem" },
            lineHeight: { xs: 1.75, md: 1.9 },
          }}
        >
          Viewing This WebSite Is On Your Own Risk.. All The information Shown On Website
          Is Based on Numerology and Astrology for Information Purposes. All Data Collected
          For Internet. We Are Not Associated with Any Illegal Matka Business or Gamblers.
          We Warn You That Matka Gambling in Your Country May be Banned or Illegal. We Are
          Not Responsible For Any Issues or Scam. We Respect All Country Rules/Laws. If You
          Not Agree With Our Site Disclaimer. Please Quit Our Site Right Now.
          Copying/Promoting/Publishing Any of Our Content in Any Type Of Media or Other
          Source is Illegal and against Law.
        </Typography>
      </Container>
    </Box>
  );
}
