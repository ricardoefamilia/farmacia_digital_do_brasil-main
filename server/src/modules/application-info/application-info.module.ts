import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../shared/modules/database/database.module';
import { ApplicationInfoController } from './application-info.controller';
import { ApplicationInfoService } from './application-info.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ApplicationInfoController],
  providers: [ApplicationInfoService],
})
export class ApplicationInfoModule {}
