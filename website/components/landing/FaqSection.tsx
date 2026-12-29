"use client";

import { useState, type SyntheticEvent } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Container,
  Typography,
} from "@mui/material";
import { Add as AddIcon, Remove as RemoveIcon } from "@mui/icons-material";
import { useAppSelector } from "@/redux/hooks";
import type { Faq } from "@/redux/services/faqsService";
import type { RootState } from "@/redux/store";
import { LANDING_NAVY, sectionTitleSx } from "./constants";

export default function FaqSection() {
  const { faqList } = useAppSelector((state: RootState) => state.faqs);
  const [expandedAccordion, setExpandedAccordion] = useState<
    string | number | false
  >(false);

  const handleAccordionChange =
    (panel: string | number) =>
    (_event: SyntheticEvent, isExpanded: boolean) => {
      setExpandedAccordion(isExpanded ? panel : false);
    };

  return (
    <Container
      component="section"
      maxWidth="lg"
      sx={{ py: { xs: 4, sm: 5, md: 6 }, px: { xs: 2, sm: 3, md: 4 } }}
    >
      <Box
        sx={{
          display: { xs: "block", md: "grid" },
          gridTemplateColumns: { md: "1fr 1.5fr" },
          gap: { md: 4, lg: 6 },
          alignItems: "start",
        }}
      >
        <Typography
          variant="h2"
          component="h2"
          sx={{
            ...sectionTitleSx,
            fontSize: {
              xs: "1.75rem",
              sm: "2.25rem",
              md: "2.5rem",
              lg: "3rem",
            },
            mb: { xs: 3, md: 0 },
            textTransform: "uppercase",
            lineHeight: 1.2,
          }}
        >
          Frequently Asked Questions
        </Typography>
        <Box>
          {faqList?.map((faq: Faq, index: number) => {
            const accordionId: string | number = faq._id ?? index;
            const isExpanded = expandedAccordion === accordionId;

            return (
              <Accordion
                key={accordionId}
                expanded={isExpanded}
                onChange={handleAccordionChange(accordionId)}
                sx={{
                  mb: { xs: 1.5, md: 2 },
                  borderRadius: { xs: 1.5, md: 2 },
                  boxShadow: 1,
                  "&:before": { display: "none" },
                  "&.Mui-expanded": {
                    margin: "0 0 16px 0",
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={
                    isExpanded ? (
                      <RemoveIcon
                        sx={{
                          color: LANDING_NAVY,
                          fontSize: { xs: "1.25rem", md: "1.5rem" },
                        }}
                      />
                    ) : (
                      <AddIcon
                        sx={{
                          color: LANDING_NAVY,
                          fontSize: { xs: "1.25rem", md: "1.5rem" },
                        }}
                      />
                    )
                  }
                  sx={{
                    bgcolor: "#fff",
                    borderRadius: isExpanded ? "8px 8px 0 0" : "8px",
                    px: { xs: 2, md: 3 },
                    py: { xs: 1, md: 1.5 },
                    "&.Mui-expanded": {
                      minHeight: { xs: 48, md: 56 },
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 600,
                      color: LANDING_NAVY,
                      fontSize: { xs: "0.9rem", sm: "0.95rem", md: "1rem" },
                      pr: 1,
                    }}
                  >
                    {faq.question || ""}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  sx={{
                    bgcolor: "#f9f9f9",
                    borderRadius: "0 0 8px 8px",
                    px: { xs: 2, md: 3 },
                    py: { xs: 1.5, md: 2 },
                  }}
                >
                  <Typography
                    sx={{
                      color: "#666",
                      lineHeight: 1.8,
                      fontSize: { xs: "0.85rem", sm: "0.9rem", md: "1rem" },
                    }}
                  >
                    {faq.answer || ""}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Box>
      </Box>
    </Container>
  );
}
