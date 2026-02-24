import { Inject, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetDocumentQuery } from '@application/queries/get-document.query';
import { DOCUMENT_REPOSITORY, DocumentRepository } from '@domain/ports/document.repository';

@QueryHandler(GetDocumentQuery)
export class GetDocumentHandler implements IQueryHandler<GetDocumentQuery> {
  constructor(
    @Inject(DOCUMENT_REPOSITORY) private readonly documentRepo: DocumentRepository,
  ) {}

  async execute(query: GetDocumentQuery) {
    const doc = await this.documentRepo.findById(query.documentId);
    if (!doc) throw new NotFoundException('Document not found');
    return doc;
  }
}

