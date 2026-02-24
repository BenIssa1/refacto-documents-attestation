import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateDocumentRequestDto } from '@application/dtos/document.dtos';
import { CreateDocumentCommand } from '@application/commands/create-document.command';
import { GetDocumentQuery } from '@application/queries/get-document.query';
import { GetDocumentEditQuery } from '@application/queries/get-document-edit.query';
import { UpdateDocumentRequestDto } from '@application/dtos/update-document.dtos';
import { UpdateDocumentCommand } from '@application/commands/update-document.command';

@Controller()
export class DocumentsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('attestation-types/:id/documents')
  async create(
    @Param('id') attestationTypeId: string,
    @Body() body: CreateDocumentRequestDto,
  ) {
    const created = await this.commandBus.execute(
      new CreateDocumentCommand(attestationTypeId, body),
    );
    return created.props;
  }

  @Get('documents/:id')
  async getById(@Param('id') id: string) {
    const doc = await this.queryBus.execute(new GetDocumentQuery(id));
    return doc.props;
  }

  @Get('documents/:id/edit')
  async getEdit(@Param('id') id: string) {
    return this.queryBus.execute(new GetDocumentEditQuery(id));
  }

  @Patch('documents/:id')
  async update(@Param('id') id: string, @Body() body: UpdateDocumentRequestDto) {
    const updated = await this.commandBus.execute(
      new UpdateDocumentCommand(id, body),
    );
    return updated.props;
  }
}

