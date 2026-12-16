export const CONTACT_INDUSTRIES = [
  "Media and Advertising",
  "Real Estate",
  "Education",
  "Healthcare",
  "Retail and E-commerce",
  "Hospitality and Tourism",
  "Finance and Banking",
  "Automobile",
  "Technology",
  "Government and NGO",
  "Other",
] as const;

export type ContactIndustry = (typeof CONTACT_INDUSTRIES)[number];
