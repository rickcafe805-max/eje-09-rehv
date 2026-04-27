import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';

import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
    private jwtService: JwtService,
  ) {}

async create(createUserDto: CreateUserDto) {

  const existe = await this.repo.findOneBy({
    email: createUserDto.email
  });

  if (existe) {
    throw new BadRequestException('Usuario duplicado');
  }

  const user = this.repo.create(createUserDto);

  return this.repo.save(user);
}

  async loginUser(dto: LoginUserDto) {

    const user = await this.repo.findOneBy({ email: dto.email });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const match = await bcrypt.compare(dto.password, user.password);

    if (!match) {
      throw new UnauthorizedException('Clave incorrecta');
    }

    return {
      accessToken: this.jwtService.sign({ userId: user.id }),
    };
  }
}