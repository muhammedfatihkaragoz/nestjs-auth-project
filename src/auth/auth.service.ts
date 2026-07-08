import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
// Local RegisterDto to avoid missing module import
interface RegisterDto {
  username: string;
  email: string;
  password: string;
}
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {

    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      10,
    );

    return this.usersService.create({
      username: registerDto.username,
      email: registerDto.email,
      password: hashedPassword,
    });

  }


  async login(email: string, password: string) {

    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException();
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password,
    );

    if (!passwordMatch) {
      throw new UnauthorizedException();
    }


    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
    });


    return {
      access_token: token,
    };

  }

}