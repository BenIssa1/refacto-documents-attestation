import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DocumentOrmEntity } from './document.entity';
import { FieldOrmEntity } from './field.entity';

@Entity({ name: 'document_field_values' })
@Index(['documentId', 'fieldId'], { unique: true })
export class DocumentFieldValueOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  documentId!: string;

  @Column({ type: 'uuid' })
  fieldId!: string;

  @Column({ type: 'jsonb', nullable: true })
  value!: unknown | null;

  @ManyToOne(() => DocumentOrmEntity, (x) => x.fieldValues, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'documentId' })
  document!: DocumentOrmEntity;

  @ManyToOne(() => FieldOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fieldId' })
  field!: FieldOrmEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}

