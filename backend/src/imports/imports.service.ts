import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { AppointmentStatus, ImportStatus } from '@prisma/client';
import csv from 'csv-parser';
import * as fs from 'fs';
import * as bcrypt from 'bcrypt';
import { fromZonedTime } from 'date-fns-tz';
import { Role } from '@prisma/client';

@Injectable()
export class ImportsService {
  constructor(private prisma: PrismaService) {}

  // =====================================================
  // CREATE IMPORT JOB
  // =====================================================
  async importCustomers(file: Express.Multer.File) {
    const job = await this.prisma.importJob.create({
      data: {
        fileName: file.originalname,
        status: ImportStatus.PENDING,
      },
    });

    // PROCESS ASYNC
    void this.processCustomerImport(job.id, file.path);

    return job;
  }

  // =====================================================
  // PROCESS CSV
  // =====================================================
  async processCustomerImport(jobId: string, filePath: string) {
    await this.prisma.importJob.update({
      where: {
        id: jobId,
      },

      data: {
        status: ImportStatus.PROCESSING,
      },
    });

    const errors: any[] = [];

    let totalRows = 0;

    let successRows = 0;

    let failedRows = 0;

    const rows: any[] = [];

    fs.createReadStream(filePath)
      .pipe(
        csv({
          mapHeaders: ({ header }) => header.trim().toLowerCase(),
        }),
      )

      .on('error', async (error) => {
        await this.prisma.importJob.update({
          where: {
            id: jobId,
          },

          data: {
            status: ImportStatus.COMPLETED_WITH_ERRORS,

            errors: [
              {
                error: error.message,
              },
            ],
          },
        });

        console.error(error);

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      })

      .on('data', (data) => {
        rows.push(data);
      })

      .on('end', async () => {
        totalRows = rows.length;

        for (const [index, row] of rows.entries()) {
          try {
            // ====================
            // REQUIRED FIELDS
            // ====================
            if (!row.name || !row.email) {
              throw new Error('Missing fields');
            }

            // ====================
            // CHECK EMAIL EXISTS
            // ====================
            const existingUser = await this.prisma.user.findUnique({
              where: {
                email: row.email,
              },
            });

            if (existingUser) {
              throw new Error('Email already exists');
            }

            // ====================
            // PASSWORD
            // ====================
            const password = await bcrypt.hash('123456', 10);

            // ====================
            // ROLE
            // ====================
            const allowedRoles = [
              'CUSTOMER',
              'PROFESSIONAL',
              'MANAGER',
            ] as const;

            const roleRaw = (row.role || '').toString().trim().toUpperCase();

            const role = allowedRoles.includes(roleRaw as any)
              ? (roleRaw as Role)
              : Role.CUSTOMER;

            // ====================
            // CREATE USER
            // ====================
            await this.prisma.$transaction(async (tx) => {
              const user = await tx.user.create({
                data: {
                  name: row.name,
                  email: row.email,
                  password,
                  role,
                },
              });

              console.log('ROLE:', role);

              // ====================
              // CREATE PROFESSIONAL
              // ====================
              if (role === Role.PROFESSIONAL) {
                console.log('CREATING PROFESSIONAL:', user.email);

                await tx.professional.create({
                  data: {
                    userId: user.id,
                  },
                });
              }
            });

            successRows++;
          } catch (error: any) {
            failedRows++;

            errors.push({
              row: index + 1,
              error: error.message,
            });
          }

          // ====================
          // UPDATE PROGRESS
          // ====================
          if ((index + 1) % 10 === 0) {
            await this.prisma.importJob.update({
              where: {
                id: jobId,
              },

              data: {
                processedRows: index + 1,
              },
            });
          }
        }

        await this.prisma.importJob.update({
          where: {
            id: jobId,
          },

          data: {
            totalRows,
            successRows,
            failedRows,

            status:
              failedRows > 0
                ? ImportStatus.COMPLETED_WITH_ERRORS
                : ImportStatus.COMPLETED,

            errors,
          },
        });

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        console.log(`[IMPORT FINISHED] ${jobId}`);
      });
  }
  // =====================================================
  // PROCESS APPOINTMENTS CSV
  // =====================================================
  async processAppointmentImport(jobId: string, filePath: string) {
    await this.prisma.importJob.update({
      where: {
        id: jobId,
      },

      data: {
        status: ImportStatus.PROCESSING,
      },
    });

    const errors: any[] = [];

    let totalRows = 0;

    let successRows = 0;

    let failedRows = 0;

    const rows: any[] = [];

    fs.createReadStream(filePath)
      .pipe(
        csv({
          mapHeaders: ({ header }) => header.trim().toLowerCase(),
        }),
      )

      .on('error', async (error) => {
        await this.prisma.importJob.update({
          where: {
            id: jobId,
          },

          data: {
            status: ImportStatus.COMPLETED_WITH_ERRORS,

            errors: [
              {
                error: error.message,
              },
            ],
          },
        });

        console.error(error);

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      })
      .on('data', (data) => {
        rows.push(data);
      })

      .on('end', async () => {
        try {
          totalRows = rows.length;

          for (const [index, row] of rows.entries()) {
            try {
              // =========================================
              // REQUIRED FIELDS
              // =========================================
              if (
                !row.customer_email ||
                !row.professional_email ||
                !row.service_name ||
                !row.start_at
              ) {
                throw new Error('Missing required fields');
              }

              // =========================================
              // CUSTOMER
              // =========================================
              const customer = await this.prisma.user.findUnique({
                where: {
                  email: row.customer_email,
                },
              });

              if (!customer) {
                throw new Error('Customer not found');
              }

              // =========================================
              // PROFESSIONAL USER
              // =========================================
              const professionalUser = await this.prisma.user.findUnique({
                where: {
                  email: row.professional_email,
                },
              });

              if (!professionalUser) {
                throw new Error('Professional user not found');
              }

              // =========================================
              // PROFESSIONAL
              // =========================================
              const professional = await this.prisma.professional.findFirst({
                where: {
                  userId: professionalUser.id,
                },
              });

              if (!professional) {
                throw new Error('Professional not found');
              }

              // =========================================
              // SERVICE
              // =========================================
              const service = await this.prisma.service.findFirst({
                where: {
                  name: row.service_name,
                },
              });

              if (!service) {
                throw new Error('Service not found');
              }

              // =========================================
              // PROFESSIONAL SERVICE
              // =========================================
              const professionalService =
                await this.prisma.professionalService.findFirst({
                  where: {
                    professionalId: professional.id,

                    serviceId: service.id,
                  },
                });

              if (!professionalService) {
                throw new Error('Professional cannot execute service');
              }

              // =========================================
              // DATE
              // =========================================
              const startAt = fromZonedTime(row.start_at, 'America/Sao_Paulo');
              if (isNaN(startAt.getTime())) {
                throw new Error('Invalid date');
              }

              const endAt = new Date(startAt);

              endAt.setUTCMinutes(endAt.getUTCMinutes() + service.duration);
              // =========================================
              // WORKING HOURS
              // =========================================
              const dayOfWeek = startAt.getUTCDay();

              const workingHour = await this.prisma.workingHour.findFirst({
                where: {
                  professionalId: professional.id,

                  weekDay: dayOfWeek,
                },
              });

              if (!workingHour) {
                throw new Error('Professional does not work this day');
              }

              const [startH, startM] = workingHour.startTime
                .split(':')
                .map(Number);

              const [endH, endM] = workingHour.endTime.split(':').map(Number);

              const startMinutes =
                startAt.getUTCHours() * 60 + startAt.getUTCMinutes();

              const endMinutes =
                endAt.getUTCHours() * 60 + endAt.getUTCMinutes();

              const workStartMinutes = startH * 60 + startM;

              const workEndMinutes = endH * 60 + endM;

              if (
                startMinutes < workStartMinutes ||
                endMinutes > workEndMinutes
              ) {
                throw new Error('Appointment outside working hours');
              }
              // =========================================
              // CONFLICT
              // =========================================
              const conflict = await this.prisma.appointment.findFirst({
                where: {
                  professionalId: professional.id,

                  status: {
                    in: [
                      AppointmentStatus.SCHEDULED,
                      AppointmentStatus.COMPLETED,
                    ],
                  },
                  startAt: {
                    lt: endAt,
                  },

                  endAt: {
                    gt: startAt,
                  },
                },
              });

              if (conflict) {
                throw new Error('Time slot already taken');
              }

              // =========================================
              // STATUS
              // =========================================
              const allowedStatus = [
                AppointmentStatus.SCHEDULED,
                AppointmentStatus.COMPLETED,
                AppointmentStatus.NO_SHOW,
                AppointmentStatus.CANCELLED,
              ];

              const status = allowedStatus.includes(
                row.status as AppointmentStatus,
              )
                ? (row.status as AppointmentStatus)
                : AppointmentStatus.SCHEDULED;
              // =========================================
              // CREATE
              // =========================================
              await this.prisma.appointment.create({
                data: {
                  customerId: customer.id,

                  professionalId: professional.id,

                  serviceId: service.id,

                  startAt,

                  endAt,

                  status,
                },
              });

              successRows++;
            } catch (error: any) {
              failedRows++;

              errors.push({
                row: index + 1,

                data: row,

                error: error.message,
              });
            }

            // =========================================
            // UPDATE PROGRESS EACH 10 ROWS
            // =========================================
            if ((index + 1) % 10 === 0) {
              await this.prisma.importJob.update({
                where: {
                  id: jobId,
                },

                data: {
                  processedRows: index + 1,
                },
              });
            }
          } // FECHA O FOR AQUI

          // =========================================
          // FINAL UPDATE
          // =========================================
          await this.prisma.importJob.update({
            where: {
              id: jobId,
            },

            data: {
              totalRows,
              successRows,
              failedRows,

              status:
                failedRows > 0
                  ? ImportStatus.COMPLETED_WITH_ERRORS
                  : ImportStatus.COMPLETED,

              errors,
            },
          });
        } catch (error: any) {
          await this.prisma.importJob.update({
            where: {
              id: jobId,
            },

            data: {
              status: ImportStatus.COMPLETED_WITH_ERRORS,

              errors: [
                {
                  error: error.message,
                },
              ],
            },
          });

          console.error(error);
        } finally {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }

        console.log(`[APPOINTMENT IMPORT FINISHED] ${jobId}`);
      });
  }

  // =====================================================
  // GET IMPORT STATUS
  // =====================================================
  async getJob(id: string) {
    const job = await this.prisma.importJob.findUnique({
      where: {
        id,
      },
    });

    if (!job) {
      throw new NotFoundException('Import job not found');
    }

    return job;
  }
  // =====================================================
  // IMPORT APPOINTMENTS
  // =====================================================
  async importAppointments(file: Express.Multer.File) {
    const job = await this.prisma.importJob.create({
      data: {
        fileName: file.originalname,
        status: ImportStatus.PENDING,
      },
    });

    void this.processAppointmentImport(job.id, file.path);

    return job;
  }
  // =========================================
  // LIST IMPORTS
  // =========================================
  async getJobs() {
    return this.prisma.importJob.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
