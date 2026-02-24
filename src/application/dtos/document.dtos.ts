import { IsNotEmpty, IsObject, IsUUID } from 'class-validator';

export class CreateDocumentRequestDto {
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @IsObject()
  values!: Record<string, unknown>; // keyed by fieldKey
}

