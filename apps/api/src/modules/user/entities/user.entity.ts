import { ApiProperty } from '@nestjs/swagger';
import type { User as UserModel } from '@repo/database';

export class UserEntity implements UserModel {
  @ApiProperty({ example: 'cljk3x9p10000v8og4z2h5k3a' })
  id!: string;

  @ApiProperty({ example: 'ada@example.com' })
  email!: string;

  @ApiProperty({ example: 'Ada Lovelace', nullable: true })
  name!: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
