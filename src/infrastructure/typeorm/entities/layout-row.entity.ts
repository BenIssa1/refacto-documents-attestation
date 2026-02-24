import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AttestationTypeOrmEntity } from './attestation-type.entity';
import { LayoutColumnOrmEntity } from './layout-column.entity';

@Entity({ name: 'layout_rows' })
@Index(['attestationTypeId', 'order'], { unique: true })
export class LayoutRowOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  attestationTypeId!: string;

  @Column({ type: 'int' })
  order!: number;

  @ManyToOne(() => AttestationTypeOrmEntity, (x) => x.layoutRows, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'attestationTypeId' })
  attestationType!: AttestationTypeOrmEntity;

  @OneToMany(() => LayoutColumnOrmEntity, (x) => x.row, {
    cascade: ['insert'],
  })
  columns!: LayoutColumnOrmEntity[];
}

