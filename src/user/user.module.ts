import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User_Entity } from './user.entity';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { Progress_Entity } from './progress.entity';
import { Score_Entity } from './score.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User_Entity, Progress_Entity, Score_Entity])], // Kết nối entity User
  providers: [UserService],                  // Service sẽ được inject
  controllers: [UserController],            // Controller xử lý API
  exports: [UserService],
})
export class UserModule {}
