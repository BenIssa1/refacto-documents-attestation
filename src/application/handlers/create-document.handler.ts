import { BadRequestException, Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateDocumentCommand } from '@application/commands/create-document.command';
import {
  ATTESTATION_TYPE_REPOSITORY,
  AttestationTypeRepository,
} from '@domain/ports/attestation-type.repository';
import { DOCUMENT_REPOSITORY, DocumentRepository } from '@domain/ports/document.repository';
import { USER_REPOSITORY, UserRepository } from '@domain/ports/user.repository';
import { DocumentStatus } from '@domain/value-objects/document-status';

@CommandHandler(CreateDocumentCommand)
export class CreateDocumentHandler
  implements ICommandHandler<CreateDocumentCommand>
{
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
    @Inject(DOCUMENT_REPOSITORY) private readonly documentRepo: DocumentRepository,
    @Inject(ATTESTATION_TYPE_REPOSITORY)
    private readonly attestationTypeRepo: AttestationTypeRepository,
  ) {}

  async execute(command: CreateDocumentCommand) {
    const form = await this.attestationTypeRepo.getForm(command.attestationTypeId);
    if (!form) {
      throw new NotFoundException('AttestationType not found');
    }

    const user = await this.userRepo.findById(command.payload.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const allowedKeys = new Set(form.fields.map((f) => f.key));
    for (const k of Object.keys(command.payload.values)) {
      if (!allowedKeys.has(k)) {
        throw new BadRequestException(`Unknown fieldKey: ${k}`);
      }
    }

    const requiredKeys = form.fields.filter((f) => f.required).map((f) => f.key);
    for (const k of requiredKeys) {
      const v = command.payload.values[k];
      if (v === undefined || v === null || v === '') {
        throw new BadRequestException(`Missing required fieldKey: ${k}`);
      }
    }

    const fieldIdByKey = new Map(form.fields.map((f) => [f.key, f.id] as const));
    const valuesByFieldId: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(command.payload.values)) {
      const fieldId = fieldIdByKey.get(key);
      if (!fieldId) continue;
      valuesByFieldId[fieldId] = value;
    }

    const created = await this.documentRepo.create({
      userId: user.props.id,
      attestationTypeId: form.attestationType.props.id,
      values: valuesByFieldId,
      status: DocumentStatus.DRAFT,
    });

    return created;
  }
}

