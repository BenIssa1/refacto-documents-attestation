import { IsObject } from 'class-validator';

export class UpdateDocumentRequestDto {
  @IsObject()
  values!: Record<string, unknown>; // keyed by fieldKey (partial update)
}

