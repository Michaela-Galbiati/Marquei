import { PublicDemoWriteGuard } from '../auth/guards/public-demo-write.guard';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import {
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
  Res,
} from '@nestjs/common';

import type { Response } from 'express';

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';
import { mkdir } from 'node:fs';
import { tmpdir } from 'node:os';

import { Parser } from 'json2csv';

import { ImportsService } from './imports.service';

// Multer creates string destinations during module import. Resolve the
// destination only when an authorized upload occurs, never on server startup.
const uploadStorage = () => diskStorage({
  destination: (_req, _file, callback) => {
    const destination = process.env.VERCEL ? tmpdir() : './uploads';
    mkdir(destination, { recursive: true }, (error) => callback(error, destination));
  },
  filename: (_req, file, callback) => {
    callback(null, `${Date.now()}-${file.originalname}`);
  },
});

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('MANAGER')
@Controller('imports')
export class ImportsController {
  constructor(private readonly importsService: ImportsService) {}

  // =====================================================
  // IMPORT CUSTOMERS CSV
  // =====================================================
  @UseGuards(PublicDemoWriteGuard)
  @Post('customers')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: uploadStorage(),
    }),
  )
  importCustomers(
    @UploadedFile()
    file: Express.Multer.File,
  ) {
    return this.importsService.importCustomers(file);
  }

  // =====================================================
  // IMPORT APPOINTMENTS CSV
  // =====================================================
  @UseGuards(PublicDemoWriteGuard)
  @Post('appointments')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: uploadStorage(),
    }),
  )
  importAppointments(
    @UploadedFile()
    file: Express.Multer.File,
  ) {
    return this.importsService.importAppointments(file);
  }

  // =====================================================
  // GET IMPORT STATUS
  // =====================================================
  @Get(':id')
  getJob(@Param('id') id: string) {
    return this.importsService.getJob(id);
  }

  // =====================================================
  // LIST IMPORTS
  // =====================================================
  @Get()
  getImports() {
    return this.importsService.getJobs();
  }

  // =====================================================
  // DOWNLOAD ERRORS CSV
  // =====================================================
  @Get(':id/errors')
  async downloadErrors(
    @Param('id') id: string,

    @Res()
    res: Response,
  ) {
    const job = await this.importsService.getJob(id);

    const errors = (job.errors as any[]) || [];

    const parser = new Parser();

    const csv = parser.parse(errors);

    res.header('Content-Type', 'text/csv');

    res.attachment(`import-errors-${id}.csv`);

    return res.send(csv);
  }
}
