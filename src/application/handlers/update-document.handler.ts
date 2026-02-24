import { BadRequestException, Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateDocumentCommand } from '@application/commands/update-document.command';
import { DOCUMENT_REPOSITORY, DocumentRepository } from '@domain/ports/document.repository';
import {
  ATTESTATION_TYPE_REPOSITORY,
  AttestationTypeRepository,
} from '@domain/ports/attestation-type.repository';
import { DocumentStatus } from '@domain/value-objects/document-status';

@CommandHandler(UpdateDocumentCommand)
export class UpdateDocumentHandler
  implements ICommandHandler<UpdateDocumentCommand>
{
  constructor(
    @Inject(DOCUMENT_REPOSITORY) private readonly documentRepo: DocumentRepository,
    @Inject(ATTESTATION_TYPE_REPOSITORY)
    private readonly attestationTypeRepo: AttestationTypeRepository,
  ) {}

  async execute(command: UpdateDocumentCommand) {
    const doc = await this.documentRepo.findById(command.documentId);
    if (!doc) throw new NotFoundException('Document not found');

    if (doc.props.status !== DocumentStatus.DRAFT) {
      throw new BadRequestException('Only draft documents can be edited');
    }

    const form = await this.attestationTypeRepo.getForm(doc.props.attestationTypeId);
    if (!form) throw new NotFoundException('AttestationType not found');

    const allowedKeys = new Set(form.fields.map((f) => f.key));
    for (const k of Object.keys(command.payload.values)) {
      if (!allowedKeys.has(k)) {
        throw new BadRequestException(`Unknown fieldKey: ${k}`);
      }
    }

    const fieldIdByKey = new Map(form.fields.map((f) => [f.key, f.id] as const));
    const existingByKey: Record<string, unknown> = {};
    for (const f of form.fields) {
      const current = doc.props.values[f.id];
      if (current !== undefined) existingByKey[f.key] = current;
    }

    const merged: Record<string, unknown> = { ...existingByKey, ...command.payload.values };
    const requiredKeys = form.fields.filter((f) => f.required).map((f) => f.key);
    for (const k of requiredKeys) {
      const v = merged[k];
      if (v === undefined || v === null || v === '') {
        throw new BadRequestException(`Missing required fieldKey: ${k}`);
      }
    }

    const valuesByFieldId: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(command.payload.values)) {
      const fieldId = fieldIdByKey.get(key);
      if (!fieldId) continue;
      valuesByFieldId[fieldId] = value;
    }

    const updated = await this.documentRepo.upsertValues({
      documentId: doc.props.id,
      values: valuesByFieldId,
    });

    return updated;
  }
}

