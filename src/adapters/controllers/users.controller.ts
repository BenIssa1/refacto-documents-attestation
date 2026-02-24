import { Body, Controller, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateUserRequestDto } from '@application/dtos/user.dtos';
import { CreateUserCommand } from '@application/commands/create-user.command';

@Controller()
export class UsersController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('users')
  async create(@Body() body: CreateUserRequestDto) {
    const created = await this.commandBus.execute(new CreateUserCommand(body));
    return created.props;
  }
}

