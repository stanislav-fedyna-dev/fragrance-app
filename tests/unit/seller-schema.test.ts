import { describe, it, expect } from "vitest";
import { getTableName } from "drizzle-orm";
import {
  sellerProfiles,
  sellerDocuments,
  sellerTypeEnum,
  verificationStatusEnum,
  sellerProfilesRelations,
  sellerDocumentsRelations,
} from "~/server/db/schema";

describe("Seller Schema (Story 1.4, AC #4)", () => {
  describe("sellerTypeEnum", () => {
    it("has fop and individual values", () => {
      expect(sellerTypeEnum.enumValues).toEqual(["fop", "individual"]);
    });
  });

  describe("verificationStatusEnum", () => {
    it("has pending, verified, rejected values", () => {
      expect(verificationStatusEnum.enumValues).toEqual([
        "pending",
        "verified",
        "rejected",
      ]);
    });
  });

  describe("seller_profiles table", () => {
    it("exists with fragrance_ prefix", () => {
      expect(getTableName(sellerProfiles)).toBe("fragrance_seller_profile");
    });

    it("has all required columns", () => {
      const cols = Object.keys(sellerProfiles);
      expect(cols).toContain("id");
      expect(cols).toContain("userId");
      expect(cols).toContain("type");
      expect(cols).toContain("companyName");
      expect(cols).toContain("edrpou");
      expect(cols).toContain("fullName");
      expect(cols).toContain("idNumber");
      expect(cols).toContain("phone");
      expect(cols).toContain("telegramChatId");
      expect(cols).toContain("verificationStatus");
      expect(cols).toContain("verifiedAt");
      expect(cols).toContain("createdAt");
      expect(cols).toContain("updatedAt");
    });
  });

  describe("seller_documents table", () => {
    it("exists with fragrance_ prefix", () => {
      expect(getTableName(sellerDocuments)).toBe("fragrance_seller_document");
    });

    it("has all required columns", () => {
      const cols = Object.keys(sellerDocuments);
      expect(cols).toContain("id");
      expect(cols).toContain("sellerProfileId");
      expect(cols).toContain("type");
      expect(cols).toContain("fileUrl");
      expect(cols).toContain("uploadedAt");
    });
  });

  describe("relations", () => {
    it("sellerProfilesRelations is defined", () => {
      expect(sellerProfilesRelations).toBeDefined();
    });

    it("sellerDocumentsRelations is defined", () => {
      expect(sellerDocumentsRelations).toBeDefined();
    });
  });
});
