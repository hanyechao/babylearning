import { IsIn, IsOptional, IsString, Matches } from 'class-validator';

const PHONE_RE = /^1\d{10}$/;

export class SendOtpDto {
  @IsString()
  @Matches(PHONE_RE, { message: 'phone must be a valid China mobile number' })
  phone!: string;

  @IsIn(['login', 'delete_account', 'export_data'])
  scene!: 'login' | 'delete_account' | 'export_data';
}

export class VerifyOtpDto {
  @IsString()
  @Matches(PHONE_RE, { message: 'phone must be a valid China mobile number' })
  phone!: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: 'code must be 6 digits' })
  code!: string;

  @IsIn(['login', 'delete_account', 'export_data'])
  scene!: string;

  @IsOptional()
  @IsString()
  nickname?: string;

  @IsOptional()
  @IsString()
  agreementVersion?: string;
}
