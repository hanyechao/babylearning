import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

const SCENES = ['task', 'game_clear', 'game_review', 'game_endless', 'manual'] as const;

export class SubmitAnswerDto {
  @IsString()
  childId!: string;

  @IsString()
  contentUnitId!: string;

  @IsIn(SCENES)
  scene!: (typeof SCENES)[number];

  @IsString()
  refId!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  attempt?: number;

  @IsNotEmpty()
  answer!: unknown;

  @IsOptional()
  @IsInt()
  costMs?: number;
}
