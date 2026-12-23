import { CanActivate, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class PublicDemoWriteGuard implements CanActivate {
  canActivate(): boolean {
    if (process.env.PUBLIC_DEMO_MODE === 'true') {
      throw new ForbiddenException('File imports are disabled in the public demo');
    }
    return true;
  }
}
