import { DocumentStatus } from '@domain/value-objects/document-status';

export class Document {
  constructor(
    public readonly props: {
      id: string;
      attestationTypeId: string;
      userId: string;
      status: DocumentStatus;
      values: Record<string, unknown>;
      filePath?: string | null;
      createdAt: Date;
      updatedAt: Date;
    },
  ) {}
}

