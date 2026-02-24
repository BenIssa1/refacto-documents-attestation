import { CreateDocumentRequestDto } from '@application/dtos/document.dtos';

export class CreateDocumentCommand {
  constructor(
    public readonly attestationTypeId: string,
    public readonly payload: CreateDocumentRequestDto,
  ) {}
}

