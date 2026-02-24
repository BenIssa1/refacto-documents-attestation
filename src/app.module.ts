import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { AttestationsModule } from '@infrastructure/modules/attestations/attestations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CqrsModule,
    DatabaseModule,
    AttestationsModule,
  ],
})
export class AppModule {}

