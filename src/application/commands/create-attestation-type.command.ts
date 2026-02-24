import { CreateAttestationTypeRequestDto } from '@application/dtos/attestation-type.dtos';

export class CreateAttestationTypeCommand {
  constructor(public readonly payload: CreateAttestationTypeRequestDto) {}
}

