import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApplicationInfoService } from './application-info.service';
import { ApplicationInfoResponseDto } from './dto/application-info-response.dto';

@ApiTags('Health')
@Controller('applicationInfo')
export class ApplicationInfoController {
  constructor(private readonly service: ApplicationInfoService) {}

  @Get()
  @ApiOperation({ summary: 'Returns application health information' })
  @ApiResponse({ 
    status: 200, 
    description: 'Application info and status of dependencies',
    type: ApplicationInfoResponseDto
  })
  getInfo(): ApplicationInfoResponseDto {
    return this.service.getApplicationInfo();
  }

  @Get('alive')
  @ApiOperation({ summary: 'Liveness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Application is alive' })
  getAlive() {
    return { status: 'UP' };
  }
}
