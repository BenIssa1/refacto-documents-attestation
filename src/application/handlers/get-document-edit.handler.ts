import { Inject, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetDocumentEditQuery } from '@application/queries/get-document-edit.query';
import { DOCUMENT_REPOSITORY, DocumentRepository } from '@domain/ports/document.repository';
import {
  ATTESTATION_TYPE_REPOSITORY,
  AttestationTypeRepository,
} from '@domain/ports/attestation-type.repository';

@QueryHandler(GetDocumentEditQuery)
export class GetDocumentEditHandler
  implements IQueryHandler<GetDocumentEditQuery>
{
  constructor(
    @Inject(DOCUMENT_REPOSITORY) private readonly documentRepo: DocumentRepository,
    @Inject(ATTESTATION_TYPE_REPOSITORY)
    private readonly attestationTypeRepo: AttestationTypeRepository,
  ) {}

  async execute(query: GetDocumentEditQuery) {
    const doc = await this.documentRepo.findById(query.documentId);
    if (!doc) throw new NotFoundException('Document not found');

    const form = await this.attestationTypeRepo.getForm(doc.props.attestationTypeId);
    if (!form) throw new NotFoundException('AttestationType not found');

    const valuesByKey: Record<string, unknown> = {};
    for (const f of form.fields) {
      const current = doc.props.values[f.id];
      if (current !== undefined) valuesByKey[f.key] = current;
      else if (f.defaultValue !== undefined && f.defaultValue !== null)
        valuesByKey[f.key] = f.defaultValue;
      else valuesByKey[f.key] = null;
    }

    return {
      document: doc.props,
      form: {
        attestationType: form.attestationType.props,
        layout: form.layout,
        fields: form.fields,
      },
      values: valuesByKey,
    };
  }
}

