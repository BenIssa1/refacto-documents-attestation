import { CreateUserRequestDto } from '@application/dtos/user.dtos';

export class CreateUserCommand {
  constructor(public readonly payload: CreateUserRequestDto) {}
}

