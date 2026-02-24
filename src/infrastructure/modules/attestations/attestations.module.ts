import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';

import { AttestationTypesController } from '@adapters/controllers/attestation-types.controller';
import { DocumentsController } from '@adapters/controllers/documents.controller';
import { UsersController } from '@adapters/controllers/users.controller';

import { FIELD_REPOSITORY } from '@domain/ports/field.repository';
import { ATTESTATION_TYPE_REPOSITORY } from '@domain/ports/attestation-type.repository';
import { DOCUMENT_REPOSITORY } from '@domain/ports/document.repository';
import { USER_REPOSITORY } from '@domain/ports/user.repository';

import { TypeOrmFieldRepository } from '@adapters/repositories/typeorm-field.repository';
import { TypeOrmAttestationTypeRepository } from '@adapters/repositories/typeorm-attestation-type.repository';
import { TypeOrmDocumentRepository } from '@adapters/repositories/typeorm-document.repository';
import { TypeOrmUserRepository } from '@adapters/repositories/typeorm-user.repository';

import { CreateAttestationTypeHandler } from '@application/handlers/create-attestation-type.handler';
import { GetAttestationFormHandler } from '@application/handlers/get-attestation-form.handler';
import { CreateDocumentHandler } from '@application/handlers/create-document.handler';
import { GetDocumentHandler } from '@application/handlers/get-document.handler';
import { CreateUserHandler } from '@application/handlers/create-user.handler';
import { GetDocumentEditHandler } from '@application/handlers/get-document-edit.handler';
import { UpdateDocumentHandler } from '@application/handlers/update-document.handler';

import { UserOrmEntity } from '@infrastructure/typeorm/entities/user.entity';
import { FieldOrmEntity } from '@infrastructure/typeorm/entities/field.entity';
import { AttestationTypeOrmEntity } from '@infrastructure/typeorm/entities/attestation-type.entity';
import { AttestationTypeFieldOrmEntity } from '@infrastructure/typeorm/entities/attestation-type-field.entity';
import { LayoutRowOrmEntity } from '@infrastructure/typeorm/entities/layout-row.entity';
import { LayoutColumnOrmEntity } from '@infrastructure/typeorm/entities/layout-column.entity';
import { DocumentOrmEntity } from '@infrastructure/typeorm/entities/document.entity';
import { DocumentFieldValueOrmEntity } from '@infrastructure/typeorm/entities/document-field-value.entity';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      UserOrmEntity,
      FieldOrmEntity,
      AttestationTypeOrmEntity,
      AttestationTypeFieldOrmEntity,
      LayoutRowOrmEntity,
      LayoutColumnOrmEntity,
      DocumentOrmEntity,
      DocumentFieldValueOrmEntity,
    ]),
  ],
  controllers: [AttestationTypesController, DocumentsController, UsersController],
  providers: [
    { provide: FIELD_REPOSITORY, useClass: TypeOrmFieldRepository },
    { provide: ATTESTATION_TYPE_REPOSITORY, useClass: TypeOrmAttestationTypeRepository },
    { provide: DOCUMENT_REPOSITORY, useClass: TypeOrmDocumentRepository },
    { provide: USER_REPOSITORY, useClass: TypeOrmUserRepository },

    CreateAttestationTypeHandler,
    GetAttestationFormHandler,
    CreateDocumentHandler,
    GetDocumentHandler,
    GetDocumentEditHandler,
    UpdateDocumentHandler,
    CreateUserHandler,
  ],
})
export class AttestationsModule {}

