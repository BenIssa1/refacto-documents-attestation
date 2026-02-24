import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Document } from '@domain/entities/document';
import { CreateDocumentInput, DocumentRepository } from '@domain/ports/document.repository';
import { DocumentOrmEntity } from '@infrastructure/typeorm/entities/document.entity';
import { DocumentFieldValueOrmEntity } from '@infrastructure/typeorm/entities/document-field-value.entity';

@Injectable()
export class TypeOrmDocumentRepository implements DocumentRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(DocumentOrmEntity)
    private readonly repo: Repository<DocumentOrmEntity>,
  ) {}

  async findById(id: string): Promise<Document | null> {
    const found = await this.repo.findOne({
      where: { id },
      relations: { fieldValues: true },
    });
    return found ? this.toDomain(found) : null;
  }

  async create(input: CreateDocumentInput): Promise<Document> {
    const saved = await this.dataSource.transaction(async (manager) => {
      const doc = manager.create(DocumentOrmEntity, {
        userId: input.userId,
        attestationTypeId: input.attestationTypeId,
        status: input.status ?? undefined,
        filePath: null,
      });
      const savedDoc = await manager.save(doc);

      const values = Object.entries(input.values).map(([fieldId, value]) =>
        manager.create(DocumentFieldValueOrmEntity, {
          documentId: savedDoc.id,
          fieldId,
          value: (value ?? null) as unknown | null,
        }),
      );
      if (values.length) await manager.save(values);

      const hydrated = await manager.findOne(DocumentOrmEntity, {
        where: { id: savedDoc.id },
        relations: { fieldValues: true },
      });
      if (!hydrated) return savedDoc;
      return hydrated;
    });

    return this.toDomain(saved);
  }

  async upsertValues(input: {
    documentId: string;
    values: Record<string, unknown>;
  }): Promise<Document> {
    const saved = await this.dataSource.transaction(async (manager) => {
      const entries = Object.entries(input.values);
      if (entries.length) {
        await manager.upsert(
          DocumentFieldValueOrmEntity,
          entries.map(([fieldId, value]) => ({
            documentId: input.documentId,
            fieldId,
            value: (value ?? null) as any,
          })),
          ['documentId', 'fieldId'],
        );
      }

      const hydrated = await manager.findOne(DocumentOrmEntity, {
        where: { id: input.documentId },
        relations: { fieldValues: true },
      });
      if (!hydrated) {
        throw new Error('Document not found after upsertValues');
      }
      return hydrated;
    });

    return this.toDomain(saved);
  }

  private toDomain(entity: DocumentOrmEntity): Document {
    const values: Record<string, unknown> = {};
    for (const fv of entity.fieldValues ?? []) {
      values[fv.fieldId] = fv.value;
    }

    return new Document({
      id: entity.id,
      userId: entity.userId,
      attestationTypeId: entity.attestationTypeId,
      status: entity.status,
      values,
      filePath: entity.filePath,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}

