import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LayoutRowOrmEntity } from './layout-row.entity';
import { FieldOrmEntity } from './field.entity';

@Entity({ name: 'layout_columns' })
@Index(['rowId', 'order'], { unique: true })
export class LayoutColumnOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  rowId!: string;

  @Column({ type: 'uuid' })
  fieldId!: string;

  @Column({ type: 'int' })
  order!: number;

  @Column({ type: 'int' })
  span!: number;

  @ManyToOne(() => LayoutRowOrmEntity, (x) => x.columns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'rowId' })
  row!: LayoutRowOrmEntity;

  @ManyToOne(() => FieldOrmEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'fieldId' })
  field!: FieldOrmEntity;
}

