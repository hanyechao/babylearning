import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class TodayQueryDto {
  @IsOptional()
  @IsString()
  childId?: string;
}

export class ItemActionDto {
  @IsOptional()
  @IsString()
  requestId?: string;
}
