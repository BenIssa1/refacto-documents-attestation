import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AttestationTypeFieldOrmEntity } from './attestation-type-field.entity';
import { LayoutRowOrmEntity } from './layout-row.entity';
import { DocumentOrmEntity } from './document.entity';

@Entity({ name: 'attestation_types' })
export class AttestationTypeOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'text', nullable: true })
  templateHtml!: string | null;

  @Column({ type: 'text', nullable: true })
  templatePath!: string | null;

  @OneToMany(() => AttestationTypeFieldOrmEntity, (x) => x.attestationType, {
    cascade: ['insert'],
  })
  fieldLinks!: AttestationTypeFieldOrmEntity[];

  @OneToMany(() => LayoutRowOrmEntity, (x) => x.attestationType, {
    cascade: ['insert'],
  })
  layoutRows!: LayoutRowOrmEntity[];

  @OneToMany(() => DocumentOrmEntity, (x) => x.attestationType)
  documents!: DocumentOrmEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

