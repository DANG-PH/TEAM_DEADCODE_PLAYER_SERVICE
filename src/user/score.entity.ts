import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User_Entity } from './user.entity';

@Entity('scores')
export class Score_Entity {

  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User_Entity, (user) => user.scores, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User_Entity;

  @Column()
  level_id: number;

  @Column()
  level_name: string;

  @Column({ default: 0 })
  score: number;

  @Column({ default: 0 })
  time_spent: number; // seconds

  @CreateDateColumn()
  completed_at: Date;
}