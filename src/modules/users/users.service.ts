import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../../common/enums/index.enum.js';
import { plainToInstance } from 'class-transformer';
import { InjectRepository } from '@nestjs/typeorm';
@Injectable()
export class UsersService {
  private readonly saltRounds = 10;
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(dto: CreateUserDto) {
    const normalizedUsername = dto.username.trim().toLowerCase();
    const existing = await this.usersRepository.findOne({
      where: { username: normalizedUsername },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Username đã tồn tại');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.saltRounds);
    const user = this.usersRepository.create({
      username: normalizedUsername,
      passwordHash,
      fullName: dto.fullName?.trim() ?? null,
      role: dto.role ?? UserRole.STAFF,
      isActive: dto.isActive ?? true,
    });

    const saveUser = await this.usersRepository.save(user);
    return saveUser;
  }

  async findAll() {
    return this.usersRepository.find();
  }

  async findOneById(id: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({
      id,
    });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    return user;
  }

  async findByUsername(username: string) {
    const user = await this.usersRepository.findOne({
      where: { username },
    });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    return user;
  }

  async validateUser(username: string, password: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { username },
      select: {
        passwordHash: true,
      },
    });
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new NotFoundException('Mật khẩu không đúng');
    }
    return user;
  }
}
