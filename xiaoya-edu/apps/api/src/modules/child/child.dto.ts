import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class CreateChildDto {
  @IsString()
  @MaxLength(20)
  nickname!: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'birthMonth must be YYYY-MM' })
  birthMonth!: string;

  @IsOptional()
  @IsIn(['male', 'female', 'unknown'])
  gender?: string;

  @IsOptional()
  @IsString()
  avatarCode?: string;

  @IsOptional()
  @IsIn(['easy', 'std', 'strict'])
  preset?: 'easy' | 'std' | 'strict';
}

export class UpdateSettingsDto {
  @IsInt()
  @Min(0)
  version!: number;

  @IsOptional() @IsInt() @Min(5) @Max(120) dailyMinutesLimit?: number;
  @IsOptional() enabledSubjects?: string[];
  @IsOptional() @IsIn(['easy', 'std', 'strict']) preset?: 'easy' | 'std' | 'strict';
  @IsOptional() firstLearnThenPlay?: boolean;
  @IsOptional() needParentApprove?: boolean;
  @IsOptional() eyeCareEnabled?: boolean;
  @IsOptional() @IsIn(['sequential', 'free']) unlockMode?: string;
  @IsOptional() @IsInt() @Min(1) weeklyCoinBudget?: number;
  @IsOptional() @IsInt() @Min(0) exchangeWeekLimit?: number;
  @IsOptional() @IsInt() @Min(0) exchangeSingleLimit?: number;
}
