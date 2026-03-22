import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Score_Entity } from './score.entity';
import { Progress_Entity } from './progress.entity';

@Entity('users')
export class User_Entity {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  auth_id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  realname: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ default: 0 })
  total_score: number;

  @OneToMany(() => Score_Entity, (score) => score.user, { cascade: true })
  scores: Score_Entity[];

  @OneToMany(() => Progress_Entity, (progress) => progress.user, { cascade: true })
  progresses: Progress_Entity[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}