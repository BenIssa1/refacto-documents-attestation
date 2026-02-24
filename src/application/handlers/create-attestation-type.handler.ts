import { BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateAttestationTypeCommand } from '@application/commands/create-attestation-type.command';
import {
  ATTESTATION_TYPE_REPOSITORY,
  AttestationTypeRepository,
} from '@domain/ports/attestation-type.repository';
import { FIELD_REPOSITORY, FieldRepository } from '@domain/ports/field.repository';

@CommandHandler(CreateAttestationTypeCommand)
export class CreateAttestationTypeHandler
  implements ICommandHandler<CreateAttestationTypeCommand>
{
  constructor(
    @Inject(FIELD_REPOSITORY) private readonly fieldRepo: FieldRepository,
    @Inject(ATTESTATION_TYPE_REPOSITORY)
    private readonly attestationTypeRepo: AttestationTypeRepository,
  ) {}

  async execute(command: CreateAttestationTypeCommand) {
    const { name, description, template, templateHtml, templatePath, fields, layout } =
      command.payload;

    const fieldByKey = new Map<
      string,
      { id: string; required: boolean; order: number; defaultValue: unknown | null }
    >();
    for (const [index, f] of fields.entries()) {
      const existing = await this.fieldRepo.findByKey(f.key);
      const field =
        existing ??
        (await this.fieldRepo.create({
          key: f.key,
          label: f.label,
          type: f.type,
          config: f.config ?? null,
        }));
      fieldByKey.set(f.key, {
        id: field.props.id,
        required: f.required ?? false,
        order: f.order ?? index + 1,
        defaultValue: (f.defaultValue ?? null) as unknown | null,
      });
    }

    const layoutInput = layout.map((row) => ({
      order: row.order,
      columns: row.columns.map((col) => {
        const found = fieldByKey.get(col.fieldKey);
        if (!found) {
          throw new BadRequestException(
            `layout references unknown fieldKey: ${col.fieldKey}`,
          );
        }
        return { order: col.order, fieldId: found.id, span: col.span };
      }),
    }));

    const fieldsConfig = Array.from(fieldByKey.values()).map((f) => ({
      fieldId: f.id,
      required: f.required,
      order: f.order,
      defaultValue: f.defaultValue,
    }));

    const created = await this.attestationTypeRepo.create({
      name,
      description: description ?? null,
      templateHtml: templateHtml ?? template ?? null,
      templatePath: templatePath ?? null,
      fields: fieldsConfig,
      layout: layoutInput,
    });

    return created;
  }
}

