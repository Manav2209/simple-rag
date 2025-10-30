import { z } from "zod";

// Categories
export const BANKING_CATEGORIES = [
  "Income",
  "Housing & Utilities",
  "Food & Dining",
  "Shopping & Lifestyle",
  "Financial Services",
  "Transfers & Payments",
  "Cash Transactions",
  "Government & Charges",
  "Uncategorized"
] as const;

export const INVESTMENT_CATEGORIES = [
  "Mutual Fund Purchase",
  "Mutual Fund Redemption",
  "Equity Buy",
  "Equity Sell",
  "Dividend Income",
  "Corporate Action",
  "Investment Charges",
  "Uncategorized"
] as const;

// Zod schemas
export const ClassifiedTransactionSchema = z.object({
  category: z.string(),
  confidence_score: z.number().int().min(0).max(100),
}).passthrough();

export const ClassificationOutputSchema = z.array(ClassifiedTransactionSchema);

export type AnyObj = Record<string, any>;

export interface OutputStruct {
  summary: Record<string, number>;
  banking_transactions: AnyObj[];
  investment_transactions: AnyObj[];
}

export interface ClassifierOptions {
  inputPath?: string;
  persistDir?: string;
  confidenceThreshold?: number;
  batchSize?: number;
  maxRetries?: number;
}
