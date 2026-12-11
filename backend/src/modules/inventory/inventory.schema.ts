import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { categories, custodyTypes, CustodyType, InventoryCategory } from './inventory-category';
import { assetLifecycleStatuses, AssetLifecycleStatus } from './inventory-lifecycle';

@Schema({ _id: false })
export class InventoryReview {
  @Prop({ type: String, required: true, enum: ['verified', 'rejected', 'revoked'] })
  decision: 'verified' | 'rejected' | 'revoked';

  @Prop({ required: true })
  actorId: string;

  @Prop({ required: true })
  reason: string;

  @Prop({ required: true })
  inspectionEvidenceId: string;

  @Prop({ required: true })
  inspectedAt: Date;

  @Prop({ required: true })
  recordedAt: Date;

  @Prop()
  stellarNonce?: string;

  @Prop()
  stellarTransactionHash?: string;
}

@Schema({ _id: false })
export class InventoryValuation {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  source: string;

  @Prop({ required: true })
  market: string;

  @Prop({ required: true })
  observedOn: string;

  @Prop()
  priceKoboPerKg?: number;

  @Prop()
  priceKoboPerUnit?: number;

  @Prop({ required: true })
  estimatedValueKobo: number;

  @Prop()
  approvedValueKobo?: number;

  @Prop({ required: true })
  actorId: string;

  @Prop({ type: String, match: /^[A-Z]{3}$/ })
  currencyCode?: string;

  @Prop({ required: true })
  recordedAt: Date;
}

@Schema({ _id: false })
export class InventoryDocument {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  reference: string;

  @Prop({ required: true })
  evidenceHash: string;

  @Prop({ required: true })
  uploadedBy: string;

  @Prop({ required: true })
  recordedAt: Date;
}

@Schema({ _id: false })
export class CustodyRecord {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true, enum: ['deposit', 'withdrawal', 'confirmation', 'adjustment'] })
  action: 'deposit' | 'withdrawal' | 'confirmation' | 'adjustment';

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  unit: 'kg' | 'unit';

  @Prop({ required: true })
  facilityName: string;

  @Prop()
  facilityReference?: string;

  @Prop({ required: true })
  countryCode: string;

  @Prop({ required: true })
  custodianActorId: string;

  @Prop({ required: true })
  recordedAt: Date;

  @Prop({ required: true })
  reference: string;

  @Prop()
  note?: string;
}

@Schema({ _id: false })
export class InventoryLifecycleEvent {
  @Prop({ type: String, required: true, enum: [...assetLifecycleStatuses] })
  previousStatus: AssetLifecycleStatus;

  @Prop({ type: String, required: true, enum: [...assetLifecycleStatuses] })
  nextStatus: AssetLifecycleStatus;

  @Prop({ required: true })
  actorId: string;

  @Prop({ required: true })
  reason: string;

  @Prop({ required: true })
  recordedAt: Date;
}

@Schema({ timestamps: true })
export class InventoryLot {
  @Prop({ required: true })
  workspaceId: string;

  @Prop({ required: true })
  warehouseActorId: string;

  @Prop({ required: true })
  receiptNumber: string;

  @Prop({ type: String, enum: [...categories] })
  category?: InventoryCategory;

  @Prop()
  commodity?: string;

  @Prop({ type: String, match: /^[A-Z]{2}$/ })
  countryCode?: string;

  @Prop({ type: String, match: /^[A-Z]{3}$/ })
  currencyCode?: string;

  @Prop()
  timeZone?: string;

  @Prop()
  quantityKg?: number;

  @Prop()
  quantity?: number;

  @Prop()
  assetName?: string;

  @Prop()
  assetIdentifier?: string;

  @Prop({ required: true })
  grade: string;

  @Prop({ required: true })
  receiptEvidenceId: string;

  @Prop({ type: String, enum: [...custodyTypes] })
  custodyType?: CustodyType;

  @Prop()
  custodyLocation?: string;

  @Prop({ type: String, required: true, enum: [...assetLifecycleStatuses], default: 'pending' })
  status: AssetLifecycleStatus;

  @Prop()
  verificationExpiresAt?: Date;

  @Prop({ type: [SchemaFactory.createForClass(InventoryReview)], default: [] })
  reviews: InventoryReview[];

  @Prop({ type: [SchemaFactory.createForClass(InventoryValuation)], default: [] })
  valuations: InventoryValuation[];

  @Prop({ type: [SchemaFactory.createForClass(InventoryLifecycleEvent)], default: [] })
  lifecycleEvents: InventoryLifecycleEvent[];

  @Prop({ type: [SchemaFactory.createForClass(InventoryDocument)], default: [] })
  documents: InventoryDocument[];

  @Prop({ type: [SchemaFactory.createForClass(CustodyRecord)], default: [] })
  custodyRecords: CustodyRecord[];

  @Prop()
  reconciledQuantityKg?: number;

  @Prop()
  reconciledQuantity?: number;

  @Prop()
  custodyConfirmedAt?: Date;

  @Prop()
  eligibilityCheckedAt?: Date;

  @Prop({ type: [String], default: [] })
  eligibilityReasons: string[];
}

export type InventoryLotDocument = HydratedDocument<InventoryLot>;
export const InventoryLotSchema = SchemaFactory.createForClass(InventoryLot);
InventoryLotSchema.index({ workspaceId: 1, receiptNumber: 1 }, { unique: true });
InventoryLotSchema.index({ workspaceId: 1, countryCode: 1, category: 1, status: 1 });
InventoryLotSchema.index({ workspaceId: 1, 'custodyRecords.facilityReference': 1 });
InventoryLotSchema.index(
  { workspaceId: 1, assetIdentifier: 1 },
  { unique: true, partialFilterExpression: { category: 'equipment' } },
);
