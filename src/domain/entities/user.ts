export class User {
  constructor(
    public readonly props: {
      id: string;
      email: string;
      fullName?: string | null;
      createdAt: Date;
      updatedAt: Date;
    },
  ) {}
}

