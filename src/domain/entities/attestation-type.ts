export class AttestationType {
  constructor(
    public readonly props: {
      id: string;
      name: string;
      description?: string | null;
      templateHtml?: string | null;
      templatePath?: string | null;
      createdAt: Date;
      updatedAt: Date;
    },
  ) {}
}

