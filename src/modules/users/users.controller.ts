import { Controller, Get, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('USER')
@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll() {
    return this.usersService.findAll();
  }

  @Get('username')
  async findByUsername(@Query('username') username: string) {
    return this.usersService.findByUsername(username);
  }
}
