import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { User_Entity } from './user.entity';
import { Score_Entity } from './score.entity';
import { Progress_Entity } from './progress.entity';
import type {
  CreateProfileRequest, CreateProfileResponse,
  GetProfileRequest,    GetProfileResponse,
  UpdateProfileRequest, UpdateProfileResponse,
  GetLeaderboardRequest,GetLeaderboardResponse,
  AddScoreRequest,      AddScoreResponse,
  GetScoresRequest,     GetScoresResponse,
} from 'proto/user.pb';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User_Entity)
    private readonly userRepo: Repository<User_Entity>,

    @InjectRepository(Score_Entity)
    private readonly scoreRepo: Repository<Score_Entity>,

    @InjectRepository(Progress_Entity)
    private readonly progressRepo: Repository<Progress_Entity>,
  ) {}

  // ------------------------------------------------------------------ Profile

  async createProfile(data: CreateProfileRequest): Promise<CreateProfileResponse> {
    const existing = await this.userRepo.findOne({ where: { auth_id: data.auth_id } });
    if (existing) {
      throw new RpcException({ code: status.ALREADY_EXISTS, message: 'Profile already exists' });
    }

    const user = this.userRepo.create({
      auth_id:  data.auth_id,
      username: data.username,
      realname: data.realname,
    });

    await this.userRepo.save(user);
    return { success: true };
  }

  async getProfile(data: GetProfileRequest): Promise<GetProfileResponse> {
    const user = await this.userRepo.findOne({ where: { auth_id: data.auth_id } });
    if (!user) {
      throw new RpcException({ code: status.NOT_FOUND, message: 'User not found' });
    }

    const rank = await this.userRepo
      .createQueryBuilder('u')
      .where('u.total_score > :score', { score: user.total_score })
      .getCount();

    return {
      auth_id:     user.auth_id,
      username:    user.username,
      realname:    user.realname,
      avatar:      user.avatar ?? '',
      total_score: user.total_score,
      rank:        rank + 1,
    };
  }

  async updateProfile(data: UpdateProfileRequest): Promise<UpdateProfileResponse> {
    const user = await this.userRepo.findOne({ where: { auth_id: data.auth_id } });
    if (!user) {
      throw new RpcException({ code: status.NOT_FOUND, message: 'User not found' });
    }

    if (data.avatar)   user.avatar   = data.avatar;
    if (data.realname) user.realname = data.realname;

    await this.userRepo.save(user);
    return { success: true };
  }

  // ------------------------------------------------------------------ Score

  async addScore(data: AddScoreRequest): Promise<AddScoreResponse> {
    const user = await this.userRepo.findOne({ where: { auth_id: data.auth_id } });
    if (!user) {
      throw new RpcException({ code: status.NOT_FOUND, message: 'User not found' });
    }

    const entry = this.scoreRepo.create({
      user,
      level_id:   data.level_id,
      level_name: `Level ${data.level_id}`, // Game service có thể truyền level_name sau
      score:      data.score,
      time_spent: data.time_spent,
    });

    await this.scoreRepo.save(entry);

    user.total_score += data.score;
    await this.userRepo.save(user);

    return { success: true, total_score: user.total_score };
  }

  async getScores(data: GetScoresRequest): Promise<GetScoresResponse> {
    const user = await this.userRepo.findOne({ where: { auth_id: data.auth_id } });
    if (!user) {
      throw new RpcException({ code: status.NOT_FOUND, message: 'User not found' });
    }

    const scores = await this.scoreRepo.find({
      where: { user: { id: user.id } },
      order: { completed_at: 'DESC' },
    });

    return {
      scores: scores.map((s) => ({
        level_id:     s.level_id,
        level_name:   s.level_name,
        score:        s.score,
        time_spent:   s.time_spent,
        completed_at: s.completed_at.toISOString(),
      })),
    };
  }

  // ------------------------------------------------------------------ Leaderboard

  async getLeaderboard(data: GetLeaderboardRequest): Promise<GetLeaderboardResponse> {
    const limit  = data.limit  || 10;
    const offset = data.offset || 0;

    const [users, total] = await this.userRepo.findAndCount({
      order:  { total_score: 'DESC' },
      take:   limit,
      skip:   offset,
    });

    const entries = users.map((u, index) => ({
      rank:        offset + index + 1,
      auth_id:     u.auth_id,
      username:    u.username,
      avatar:      u.avatar ?? '',
      total_score: u.total_score,
    }));

    return { entries, total };
  }
}