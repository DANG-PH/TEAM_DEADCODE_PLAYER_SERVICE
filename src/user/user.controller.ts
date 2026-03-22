import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { UserService } from './user.service';
import { PLAYER_SERVICE_NAME } from 'proto/user.pb';
import type {
  CreateProfileRequest, CreateProfileResponse,
  GetProfileRequest,    GetProfileResponse,
  UpdateProfileRequest, UpdateProfileResponse,
  GetLeaderboardRequest,GetLeaderboardResponse,
  AddScoreRequest,      AddScoreResponse,
  GetScoresRequest,     GetScoresResponse,
} from 'proto/user.pb';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @GrpcMethod(PLAYER_SERVICE_NAME, 'CreateProfile')
  async createProfile(data: CreateProfileRequest): Promise<CreateProfileResponse> {
    return this.userService.createProfile(data);
  }

  @GrpcMethod(PLAYER_SERVICE_NAME, 'GetProfile')
  async getProfile(data: GetProfileRequest): Promise<GetProfileResponse> {
    return this.userService.getProfile(data);
  }

  @GrpcMethod(PLAYER_SERVICE_NAME, 'UpdateProfile')
  async updateProfile(data: UpdateProfileRequest): Promise<UpdateProfileResponse> {
    return this.userService.updateProfile(data);
  }

  @GrpcMethod(PLAYER_SERVICE_NAME, 'AddScore')
  async addScore(data: AddScoreRequest): Promise<AddScoreResponse> {
    return this.userService.addScore(data);
  }

  @GrpcMethod(PLAYER_SERVICE_NAME, 'GetScores')
  async getScores(data: GetScoresRequest): Promise<GetScoresResponse> {
    return this.userService.getScores(data);
  }

  @GrpcMethod(PLAYER_SERVICE_NAME, 'GetLeaderboard')
  async getLeaderboard(data: GetLeaderboardRequest): Promise<GetLeaderboardResponse> {
    return this.userService.getLeaderboard(data);
  }
}