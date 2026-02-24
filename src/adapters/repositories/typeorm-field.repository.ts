import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Field } from '@domain/entities/field';
import { CreateFieldInput, FieldRepository } from '@domain/ports/field.repository';
import { FieldOrmEntity } from '@infrastructure/typeorm/entities/field.entity';

@Injectable()
export class TypeOrmFieldRepository implements FieldRepository {
  constructor(
    @InjectRepository(FieldOrmEntity)
    private readonly repo: Repository<FieldOrmEntity>,
  ) {}

  async findById(id: string): Promise<Field | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? this.toDomain(found) : null;
  }

  async findByKey(key: string): Promise<Field | null> {
    const found = await this.repo.findOne({ where: { key } });
    return found ? this.toDomain(found) : null;
  }

  async create(input: CreateFieldInput): Promise<Field> {
    const entity = this.repo.create({
      key: input.key,
      label: input.label,
      type: input.type,
      config: input.config ?? null,
    });
    const saved = await this.repo.save(entity);
    return this.toDomain(saved);
  }

  private toDomain(entity: FieldOrmEntity): Field {
    return new Field({
      id: entity.id,
      key: entity.key,
      label: entity.label,
      type: entity.type,
      config: entity.config ?? null,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}

