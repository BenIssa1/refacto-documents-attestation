import { UpdateDocumentRequestDto } from '@application/dtos/update-document.dtos';

export class UpdateDocumentCommand {
  constructor(
    public readonly documentId: string,
    public readonly payload: UpdateDocumentRequestDto,
  ) {}
}

