import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { DocumentStatus } from '@domain/value-objects/document-status';
import { UserOrmEntity } from './user.entity';
import { AttestationTypeOrmEntity } from './attestation-type.entity';
import { DocumentFieldValueOrmEntity } from './document-field-value.entity';

@Entity({ name: 'documents' })
export class DocumentOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'uuid' })
  attestationTypeId!: string;

  @Column({ type: 'varchar', length: 32, default: DocumentStatus.DRAFT })
  status!: DocumentStatus;

  @Column({ type: 'text', nullable: true })
  filePath!: string | null;

  @ManyToOne(() => UserOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user!: UserOrmEntity;

  @ManyToOne(() => AttestationTypeOrmEntity, (x) => x.documents, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'attestationTypeId' })
  attestationType!: AttestationTypeOrmEntity;

  @OneToMany(() => DocumentFieldValueOrmEntity, (x) => x.document, {
    cascade: ['insert'],
  })
  fieldValues!: DocumentFieldValueOrmEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

