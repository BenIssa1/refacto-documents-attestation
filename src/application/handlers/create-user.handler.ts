import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateUserCommand } from '@application/commands/create-user.command';
import { USER_REPOSITORY, UserRepository } from '@domain/ports/user.repository';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
  ) {}

  async execute(command: CreateUserCommand) {
    return this.userRepo.create({
      email: command.payload.email,
      fullName: command.payload.fullName ?? null,
    });
  }
}

