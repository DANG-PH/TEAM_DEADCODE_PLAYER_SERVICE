import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User_Entity } from './user.entity';

@Entity('progresses')
export class Progress_Entity {

  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User_Entity, (user) => user.progresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User_Entity;

  @Column()
  level_id: number;

  @Column()
  level_name: string;

  @Column({ default: false })
  is_completed: boolean;

  @Column({ default: 0 })
  challenges_done: number;

  @Column({ default: 0 })
  challenges_total: number;

  @Column({ default: 0 })
  score: number;

  @Column({ default: 0 })
  time_spent: number; // seconds

  @CreateDateColumn()
  started_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}