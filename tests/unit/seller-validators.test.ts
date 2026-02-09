import { describe, it, expect } from "vitest";
import {
  fopRegistrationSchema,
  individualRegistrationSchema,
  sellerRegistrationSchema,
  documentUrlsSchema,
} from "~/lib/validators/seller";

describe("Seller Validators (Story 1.4, AC #8)", () => {
  describe("fopRegistrationSchema", () => {
    const validFop = {
      email: "seller@test.com",
      phone: "+380501234567",
      sellerType: "fop" as const,
      companyName: "ФОП Іванов",
      edrpou: "12345678",
    };

    it("accepts valid FOP data", () => {
      const result = fopRegistrationSchema.safeParse(validFop);
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = fopRegistrationSchema.safeParse({
        ...validFop,
        email: "bad",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe("Невірний формат email");
      }
    });

    it("rejects invalid phone format", () => {
      const result = fopRegistrationSchema.safeParse({
        ...validFop,
        phone: "0501234567",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe("Формат: +380XXXXXXXXX");
      }
    });

    it("rejects ЄДРПОУ with wrong length", () => {
      const result = fopRegistrationSchema.safeParse({
        ...validFop,
        edrpou: "1234567",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe(
          "ЄДРПОУ має містити 8 цифр",
        );
      }
    });

    it("rejects ЄДРПОУ with non-digit characters", () => {
      const result = fopRegistrationSchema.safeParse({
        ...validFop,
        edrpou: "1234567a",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe("Тільки цифри");
      }
    });

    it("rejects company name shorter than 2 chars", () => {
      const result = fopRegistrationSchema.safeParse({
        ...validFop,
        companyName: "Ф",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe("Мінімум 2 символи");
      }
    });
  });

  describe("individualRegistrationSchema", () => {
    const validIndividual = {
      email: "seller@test.com",
      phone: "+380671234567",
      sellerType: "individual" as const,
      fullName: "Іванов Іван Іванович",
      idNumber: "123456789",
    };

    it("accepts valid individual data", () => {
      const result =
        individualRegistrationSchema.safeParse(validIndividual);
      expect(result.success).toBe(true);
    });

    it("rejects full name shorter than 2 chars", () => {
      const result = individualRegistrationSchema.safeParse({
        ...validIndividual,
        fullName: "І",
      });
      expect(result.success).toBe(false);
    });

    it("rejects ID number shorter than 6 chars", () => {
      const result = individualRegistrationSchema.safeParse({
        ...validIndividual,
        idNumber: "12345",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe("Мінімум 6 символів");
      }
    });
  });

  describe("sellerRegistrationSchema (discriminated union)", () => {
    it("parses FOP registration correctly", () => {
      const result = sellerRegistrationSchema.safeParse({
        email: "seller@test.com",
        phone: "+380501234567",
        sellerType: "fop",
        companyName: "ФОП Тест",
        edrpou: "12345678",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sellerType).toBe("fop");
      }
    });

    it("parses individual registration correctly", () => {
      const result = sellerRegistrationSchema.safeParse({
        email: "seller@test.com",
        phone: "+380671234567",
        sellerType: "individual",
        fullName: "Іванов Іван",
        idNumber: "123456",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sellerType).toBe("individual");
      }
    });

    it("rejects unknown sellerType", () => {
      const result = sellerRegistrationSchema.safeParse({
        email: "seller@test.com",
        phone: "+380501234567",
        sellerType: "unknown",
        companyName: "Test",
        edrpou: "12345678",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("documentUrlsSchema", () => {
    it("accepts array with valid URLs", () => {
      const result = documentUrlsSchema.safeParse([
        "https://r2.example.com/doc1.jpg",
      ]);
      expect(result.success).toBe(true);
    });

    it("rejects empty array", () => {
      const result = documentUrlsSchema.safeParse([]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toBe(
          "Завантажте хоча б один документ",
        );
      }
    });

    it("rejects invalid URLs", () => {
      const result = documentUrlsSchema.safeParse(["not-a-url"]);
      expect(result.success).toBe(false);
    });
  });
});
