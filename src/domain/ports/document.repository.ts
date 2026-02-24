import { Document } from '@domain/entities/document';
import { DocumentStatus } from '@domain/value-objects/document-status';

export const DOCUMENT_REPOSITORY = Symbol('DOCUMENT_REPOSITORY');

export type CreateDocumentInput = {
  userId: string;
  attestationTypeId: string;
  values: Record<string, unknown>; // keyed by fieldId
  status?: DocumentStatus;
};

export interface DocumentRepository {
  findById(id: string): Promise<Document | null>;
  create(input: CreateDocumentInput): Promise<Document>;
  upsertValues(input: {
    documentId: string;
    values: Record<string, unknown>; // keyed by fieldId
  }): Promise<Document>;
}

