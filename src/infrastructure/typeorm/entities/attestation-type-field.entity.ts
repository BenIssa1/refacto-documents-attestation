import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AttestationTypeOrmEntity } from './attestation-type.entity';
import { FieldOrmEntity } from './field.entity';

@Entity({ name: 'attestation_type_fields' })
@Index(['attestationTypeId', 'fieldId'], { unique: true })
export class AttestationTypeFieldOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  attestationTypeId!: string;

  @Column({ type: 'uuid' })
  fieldId!: string;

  @Column({ type: 'boolean', default: false })
  required!: boolean;

  @Column({ type: 'int', default: 0 })
  order!: number;

  @Column({ type: 'jsonb', nullable: true })
  defaultValue!: unknown | null;

  @ManyToOne(() => AttestationTypeOrmEntity, (x) => x.fieldLinks, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'attestationTypeId' })
  attestationType!: AttestationTypeOrmEntity;

  @ManyToOne(() => FieldOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fieldId' })
  field!: FieldOrmEntity;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}

