import { Field } from '@domain/entities/field';
import { FieldType } from '@domain/value-objects/field-type';

export const FIELD_REPOSITORY = Symbol('FIELD_REPOSITORY');

export type CreateFieldInput = {
  key: string;
  label: string;
  type: FieldType;
  config?: Record<string, unknown> | null;
};

export interface FieldRepository {
  findById(id: string): Promise<Field | null>;
  findByKey(key: string): Promise<Field | null>;
  create(input: CreateFieldInput): Promise<Field>;
}

