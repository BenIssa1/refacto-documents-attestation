import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateAttestationTypeRequestDto } from '@application/dtos/attestation-type.dtos';
import { CreateAttestationTypeCommand } from '@application/commands/create-attestation-type.command';
import { GetAttestationFormQuery } from '@application/queries/get-attestation-form.query';

@Controller()
export class AttestationTypesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('attestation-types')
  async create(@Body() body: CreateAttestationTypeRequestDto) {
    const created = await this.commandBus.execute(
      new CreateAttestationTypeCommand(body),
    );
    return created.props;
  }

  @Get('attestation-types/:id/form')
  async getForm(@Param('id') id: string) {
    const form = await this.queryBus.execute(new GetAttestationFormQuery(id));
    return {
      attestationType: form.attestationType.props,
      fields: form.fields,
      layout: form.layout,
    };
  }
}

