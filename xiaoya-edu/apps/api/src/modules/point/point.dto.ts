import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class GrantManualDto {
  @IsString()
  childId!: string;

  @IsInt()
  @Min(1)
  @Max(50)
  amount!: number;

  @IsOptional()
  @IsString()
  note?: string;

  /** 幂等键，家长端生成 */
  @IsString()
  requestId!: string;
}

export class QueryChildDto {
  @IsString()
  childId!: string;
}

export class LedgerQueryDto extends QueryChildDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number = 20;
}
