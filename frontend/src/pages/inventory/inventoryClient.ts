export type Valuation = {
  id: string;
  market: string;
  source: string;
  observedOn: string;
  priceKoboPerUnit: number;
  estimatedValueKobo: number;
  approvedValueKobo?: number;
  currencyCode?: string;
  recordedAt: string;
};
export type Decision = "verified" | "rejected" | "revoked";
export type Role = "warehouse" | "verifier" | "lender";
export const roleLabels: Record<Role, string> = {
  warehouse: "Asset operator",
  verifier: "Verifier",
  lender: "Lender",
};
export type Actor = { id: string; role: Role; stellarAccount?: string; walletAddress?: string };
export type StellarProof = { account: string; dataName: string; dataValue: string };
export type CustodyRecord = {
  id: string;
  action: "deposit" | "withdrawal" | "confirmation" | "adjustment";
  quantity: number;
  unit: "kg" | "unit";
  facilityName: string;
  facilityReference?: string;
  countryCode: string;
  custodianActorId: string;
  recordedAt: string;
  reference: string;
  note?: string;
};

export type AssetDocument = {
  id: string;
  type: string;
  reference: string;
  evidenceHash: string;
  uploadedBy: string;
  recordedAt: string;
};

export type Lot = {
  id: string;
  receiptNumber: string;
  category: Category;
  assetName: string;
  assetIdentifier?: string;
  quantity: number;
  unit: "kg" | "unit";
  grade: string;
  receiptEvidenceId: string;
  custodyType: CustodyType;
  custodyLocation?: string;
  countryCode?: string;
  currencyCode?: string;
  timeZone?: string;
  status: "pending" | Decision;
  verificationCurrent: boolean;
  verificationExpiresAt?: string;
  reconciledQuantity?: number;
  custodyConfirmedAt?: string;
  eligibilityCheckedAt?: string;
  eligibilityReasons?: string[];
  custodyRecords?: CustodyRecord[];
  documents?: AssetDocument[];
  valuations?: Valuation[];
  reviews: {
    decision: Decision;
    reason: string;
    actorId: string;
    recordedAt: string;
    inspectedAt: string;
    inspectionEvidenceId: string;
    stellarTransactionHash?: string;
    demoProofRecorded?: boolean;
  }[];
};

export type LotInput = Pick<Lot, "receiptNumber" | "category" | "quantity" | "grade" | "receiptEvidenceId">
  & { assetName?: string; assetIdentifier?: string; custodyType?: CustodyType; custodyLocation?: string };
export type ReviewInput = Pick<Lot["reviews"][number], "decision" | "reason" | "inspectedAt" | "inspectionEvidenceId">;
export type ValuationInput = Pick<Valuation, "market" | "source" | "observedOn" | "priceKoboPerUnit" | "approvedValueKobo">;
export type CustodyInput = Pick<CustodyRecord, "action" | "quantity" | "unit" | "facilityName" | "facilityReference" | "reference" | "note">;
export type DocumentInput = Pick<AssetDocument, "type" | "reference" | "evidenceHash">;
export type EligibilityResult = { eligible: boolean; reasons: string[]; checkedAt?: string };

export type InventoryClient = {
  list(): Promise<Lot[]>;
  register(input: LotInput): Promise<Lot>;
  review(id: string, input: ReviewInput): Promise<Lot>;
  value(id: string, input: ValuationInput): Promise<Lot>;
  recordDocument(id: string, input: DocumentInput): Promise<Lot>;
  recordCustody(id: string, input: CustodyInput): Promise<Lot>;
  checkEligibility(id: string): Promise<EligibilityResult>;
  prepareProof(id: string): Promise<StellarProof>;
  recordProof(id: string, transactionHash: string): Promise<Lot>;
};

export class InventoryRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function liveInventory(api: string, key: string): InventoryClient & { session(): Promise<Actor> } {
  async function request<T>(path: string, body?: object): Promise<T> {
    const response = await fetch(`${api.replace(/\/$/, "")}/inventory/${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data === null) {
      const message = Array.isArray(data?.message) ? data.message.join(". ") : data?.message;
      throw new InventoryRequestError(message || `Inventory API request failed (${response.status})`, response.status);
    }
    return data as T;
  }

  return {
    session: () => request("session"),
    list: () => request("lots"),
    register: (input) => request("lots", input),
    review: (id, input) => request(`lots/${encodeURIComponent(id)}/reviews`, input),
    value: (id, input) => request(`lots/${encodeURIComponent(id)}/valuations`, input),
    recordDocument: (id, input) => request(`lots/${encodeURIComponent(id)}/documents`, input),
    recordCustody: (id, input) => request(`lots/${encodeURIComponent(id)}/custody`, input),
    checkEligibility: (id) => request(`lots/${encodeURIComponent(id)}/eligibility/check`, {}),
    prepareProof: (id) => request(`lots/${encodeURIComponent(id)}/stellar-proof`),
    recordProof: (id, transactionHash) => request(`lots/${encodeURIComponent(id)}/stellar-proof`, { transactionHash }),
  };
}

export async function connectInventory(api: string, key: string, selectedRole: Role) {
  const client = liveInventory(api, key);
  const actor = await client.session();
  if (actor.role !== selectedRole) {
    throw new Error(`This access key belongs to the ${roleLabels[actor.role]} role. Choose that role to continue.`);
  }
  return { actor, lots: await client.list() };
}
export const inventoryCategories = {
  maize: { label: "Maize", unit: "kg", priceUnit: "kilogram", conditionLabel: "Grade" },
  agricultural_commodity: { label: "Agricultural commodity", unit: "kg", priceUnit: "kilogram", conditionLabel: "Grade", identifierLabel: "Commodity reference" },
  precious_metal: { label: "Precious metal", unit: "unit", priceUnit: "unit", conditionLabel: "Purity", identifierLabel: "Asset reference" },
  collectible: { label: "Collectible", unit: "unit", priceUnit: "unit", conditionLabel: "Condition", identifierLabel: "Asset reference" },
  real_estate: { label: "Real estate", unit: "unit", priceUnit: "unit", conditionLabel: "Condition", identifierLabel: "Property reference" },
  packaged_goods: { label: "Packaged goods", unit: "unit", priceUnit: "unit", conditionLabel: "Condition", identifierLabel: "Batch ID" },
  spare_parts: { label: "Spare parts", unit: "unit", priceUnit: "unit", conditionLabel: "Condition", identifierLabel: "SKU or part number" },
  equipment: { label: "Equipment", unit: "unit", priceUnit: "unit", conditionLabel: "Condition", identifierLabel: "Serial number" },
} as const;

export type Category = keyof typeof inventoryCategories;

export const custodyOptions = {
  owner_site: { label: "Owner’s site", reference: "Asset reference", evidence: "Ownership evidence ID",
    evidenceHint: "For example, an invoice or fixed asset register entry." },
  third_party: { label: "Third-party custodian", reference: "Custody reference", evidence: "Custody evidence ID",
    evidenceHint: "For example, a signed custody acknowledgment." },
  warehouse: { label: "Warehouse", reference: "Receipt number", evidence: "Receipt evidence ID",
    evidenceHint: "For example, the document ID for the warehouse receipt." },
} as const;

export type CustodyType = keyof typeof custodyOptions;

