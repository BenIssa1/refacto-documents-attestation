import { FieldType } from '@domain/value-objects/field-type';

export class Field {
  constructor(
    public readonly props: {
      id: string;
      key: string;
      label: string;
      type: FieldType;
      config?: Record<string, unknown> | null;
      createdAt: Date;
      updatedAt: Date;
    },
  ) {}
}

