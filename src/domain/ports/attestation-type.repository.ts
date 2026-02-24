import { AttestationType } from '@domain/entities/attestation-type';

export const ATTESTATION_TYPE_REPOSITORY = Symbol(
  'ATTESTATION_TYPE_REPOSITORY',
);

export type AttestationTypeFieldConfig = {
  fieldId: string;
  required: boolean;
  order: number;
  defaultValue?: unknown | null;
};

export type LayoutColumnInput = {
  order: number;
  fieldId: string;
  span: number; // 1..12
};

export type LayoutRowInput = {
  order: number;
  columns: LayoutColumnInput[];
};

export type CreateAttestationTypeInput = {
  name: string;
  description?: string | null;
  templateHtml?: string | null;
  templatePath?: string | null;
  fields: AttestationTypeFieldConfig[];
  layout: LayoutRowInput[];
};

export type AttestationTypeForm = {
  attestationType: AttestationType;
  fields: Array<{
    id: string;
    key: string;
    label: string;
    type: string;
    required: boolean;
    order: number;
    defaultValue?: unknown | null;
    config?: Record<string, unknown> | null;
  }>;
  layout: Array<{
    order: number;
    columns: Array<{
      order: number;
      span: number;
      fieldId: string;
      field: {
        id: string;
        key: string;
        label: string;
        type: string;
        required: boolean;
        order: number;
        defaultValue?: unknown | null;
        config?: Record<string, unknown> | null;
      };
    }>;
  }>;
};

export interface AttestationTypeRepository {
  findById(id: string): Promise<AttestationType | null>;
  create(input: CreateAttestationTypeInput): Promise<AttestationType>;
  getForm(id: string): Promise<AttestationTypeForm | null>;
  listFieldIdsForType(id: string): Promise<string[]>;
  mapFieldKeysToIds(
    keys: string[],
  ): Promise<Array<{ key: string; id: string }>>;
}

