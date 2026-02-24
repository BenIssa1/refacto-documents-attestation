import { Inject, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetAttestationFormQuery } from '@application/queries/get-attestation-form.query';
import {
  ATTESTATION_TYPE_REPOSITORY,
  AttestationTypeRepository,
} from '@domain/ports/attestation-type.repository';

@QueryHandler(GetAttestationFormQuery)
export class GetAttestationFormHandler
  implements IQueryHandler<GetAttestationFormQuery>
{
  constructor(
    @Inject(ATTESTATION_TYPE_REPOSITORY)
    private readonly attestationTypeRepo: AttestationTypeRepository,
  ) {}

  async execute(query: GetAttestationFormQuery) {
    const form = await this.attestationTypeRepo.getForm(query.attestationTypeId);
    if (!form) throw new NotFoundException('AttestationType not found');
    return form;
  }
}

