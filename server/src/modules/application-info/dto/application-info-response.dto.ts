import { ApiProperty } from '@nestjs/swagger';

export class ConnectionStatusDto {
  @ApiProperty({ example: true, description: 'Indica se a conexão está ativa' })
  connected: boolean;
}

export class ApplicationInfoResponseDto {
  @ApiProperty({ example: 'FarmaciaDigital', description: 'Nome da aplicação' })
  application: string;

  @ApiProperty({ example: '2026-03-12T01:15:48.914Z', description: 'Data e hora atual do servidor' })
  timestamp: string;

  @ApiProperty({ type: ConnectionStatusDto, description: 'Status da conexão com o banco de dados' })
  database: ConnectionStatusDto;

  @ApiProperty({ type: ConnectionStatusDto, description: 'Status da conexão com o Redis' })
  redis: ConnectionStatusDto;

  @ApiProperty({ example: 'UP', enum: ['UP', 'DOWN'], description: 'Status geral da aplicação' })
  status: 'UP' | 'DOWN';
}
