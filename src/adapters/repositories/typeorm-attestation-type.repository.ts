import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { AttestationType } from '@domain/entities/attestation-type';
import {
  AttestationTypeForm,
  AttestationTypeRepository,
  CreateAttestationTypeInput,
} from '@domain/ports/attestation-type.repository';
import { AttestationTypeOrmEntity } from '@infrastructure/typeorm/entities/attestation-type.entity';
import { AttestationTypeFieldOrmEntity } from '@infrastructure/typeorm/entities/attestation-type-field.entity';
import { LayoutRowOrmEntity } from '@infrastructure/typeorm/entities/layout-row.entity';
import { LayoutColumnOrmEntity } from '@infrastructure/typeorm/entities/layout-column.entity';
import { FieldOrmEntity } from '@infrastructure/typeorm/entities/field.entity';

@Injectable()
export class TypeOrmAttestationTypeRepository implements AttestationTypeRepository {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(AttestationTypeOrmEntity)
    private readonly repo: Repository<AttestationTypeOrmEntity>,
    @InjectRepository(FieldOrmEntity)
    private readonly fieldRepo: Repository<FieldOrmEntity>,
    @InjectRepository(AttestationTypeFieldOrmEntity)
    private readonly linkRepo: Repository<AttestationTypeFieldOrmEntity>,
  ) {}

  async findById(id: string): Promise<AttestationType | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? this.toDomain(found) : null;
  }

  async create(input: CreateAttestationTypeInput): Promise<AttestationType> {
    const created = await this.dataSource.transaction(async (manager) => {
      const type = manager.create(AttestationTypeOrmEntity, {
        name: input.name,
        description: input.description ?? null,
        templateHtml: input.templateHtml ?? null,
        templatePath: input.templatePath ?? null,
      });
      const savedType = await manager.save(type);

      const links = input.fields.map((f) =>
        manager.create(AttestationTypeFieldOrmEntity, {
          attestationTypeId: savedType.id,
          fieldId: f.fieldId,
          required: f.required,
          order: f.order,
          defaultValue: (f.defaultValue ?? null) as unknown | null,
        }),
      );
      await manager.save(links);

      for (const r of input.layout) {
        const row = await manager.save(
          manager.create(LayoutRowOrmEntity, {
            attestationTypeId: savedType.id,
            order: r.order,
          }),
        );

        const cols = r.columns.map((c) =>
          manager.create(LayoutColumnOrmEntity, {
            rowId: row.id,
            fieldId: c.fieldId,
            order: c.order,
            span: c.span,
          }),
        );
        await manager.save(cols);
      }

      return savedType;
    });

    return this.toDomain(created);
  }

  async getForm(id: string): Promise<AttestationTypeForm | null> {
    const found = await this.repo.findOne({
      where: { id },
      relations: {
        fieldLinks: { field: true },
        layoutRows: { columns: { field: true } },
      },
      order: {
        layoutRows: { order: 'ASC', columns: { order: 'ASC' } },
      },
    });
    if (!found) return null;

    const attestationType = this.toDomain(found);
    const fields = (found.fieldLinks ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((l) => ({
        id: l.field.id,
        key: l.field.key,
        label: l.field.label,
        type: l.field.type,
        config: l.field.config ?? null,
        required: l.required,
        order: l.order,
        defaultValue: l.defaultValue ?? null,
      }));

    const fieldById = new Map(fields.map((f) => [f.id, f] as const));

    const layout = (found.layoutRows ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((r) => ({
        order: r.order,
        columns: (r.columns ?? [])
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((c) => ({
            order: c.order,
            fieldId: c.fieldId,
            span: c.span,
            field: fieldById.get(c.fieldId) ?? {
              id: c.fieldId,
              key: c.field?.key ?? '',
              label: c.field?.label ?? '',
              type: c.field?.type ?? '',
              required: false,
              order: 0,
              defaultValue: null,
              config: c.field?.config ?? null,
            },
          })),
      }));

    return { attestationType, fields, layout };
  }

  async listFieldIdsForType(id: string): Promise<string[]> {
    const links = await this.linkRepo.find({
      where: { attestationTypeId: id },
      select: { fieldId: true },
    });
    return links.map((l) => l.fieldId);
  }

  async mapFieldKeysToIds(
    keys: string[],
  ): Promise<Array<{ key: string; id: string }>> {
    if (keys.length === 0) return [];
    const fields = await this.fieldRepo.find({
      where: { key: In(keys) },
      select: { id: true, key: true },
    });
    return fields.map((f) => ({ key: f.key, id: f.id }));
  }

  private toDomain(entity: AttestationTypeOrmEntity): AttestationType {
    return new AttestationType({
      id: entity.id,
      name: entity.name,
      description: entity.description,
      templateHtml: entity.templateHtml,
      templatePath: entity.templatePath,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}

