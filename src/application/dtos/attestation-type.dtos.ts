import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FieldType } from '@domain/value-objects/field-type';

export class CreateFieldDefinitionDto {
  @IsString()
  @IsNotEmpty()
  key!: string;

  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsEnum(FieldType)
  type!: FieldType;

  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;

  @IsOptional()
  required?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @IsOptional()
  defaultValue?: unknown;
}

export class CreateLayoutColumnDto {
  @IsInt()
  @Min(1)
  order!: number;

  @IsString()
  @IsNotEmpty()
  fieldKey!: string;

  @IsInt()
  @Min(1)
  @Max(12)
  span!: number;
}

export class CreateLayoutRowDto {
  @IsInt()
  @Min(1)
  order!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateLayoutColumnDto)
  columns!: CreateLayoutColumnDto[];
}

export class CreateAttestationTypeRequestDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  templateHtml?: string;

  @IsOptional()
  @IsString()
  templatePath?: string;

  @IsOptional()
  @IsString()
  template?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateFieldDefinitionDto)
  fields!: CreateFieldDefinitionDto[];

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateLayoutRowDto)
  layout!: CreateLayoutRowDto[];
}

