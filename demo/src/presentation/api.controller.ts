import { Body, Controller, Get, Headers, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CaptureInput, RegisterLotInput, TraceService } from '../application/trace.service';
import { DemoApi } from './demo-api';

const USER_HEADER = 'x-demo-user';

/** API JSON del demo local. La lógica está en `DemoApi`, compartida con el demo publicado (ADR-0025). */
@Controller('api')
export class ApiController {
  private readonly api: DemoApi;

  constructor(trace: TraceService) {
    this.api = new DemoApi(trace);
  }

  @Get('config')
  config() {
    return this.api.config();
  }

  @Get('summary')
  summary() {
    return this.api.summary();
  }

  @Get('catalog')
  catalog() {
    return this.api.catalog();
  }

  @Get('lots')
  lots() {
    return this.api.lots();
  }

  @Get('lots/:id')
  lot(@Param('id') id: string) {
    return this.api.lot(id);
  }

  @Get('inventory')
  inventory() {
    return this.api.inventory();
  }

  @Get('losses')
  losses() {
    return this.api.losses();
  }

  @Get('dispatches')
  dispatches() {
    return this.api.dispatches();
  }

  @Get('events')
  events(@Query('limit') limit?: string, @Query('status') status?: string) {
    return this.api.events(limit, status);
  }

  @Get('labels')
  labels() {
    return this.api.labels();
  }

  @Get('locations/:id/reach')
  reach(
    @Param('id') id: string,
    @Query('date') date?: string,
    @Query('productId') productId?: string,
  ) {
    return this.api.reach(id, date, productId);
  }

  @Get('scan/:code')
  scan(@Param('code') code: string) {
    return this.api.scan(code);
  }

  @Get('import-check')
  importCheck() {
    return this.api.importCheck();
  }

  @Post('lots')
  registerLot(@Headers(USER_HEADER) user: string, @Body() body: RegisterLotInput) {
    return this.api.registerLot(user, body);
  }

  @Post('events')
  submit(
    @Headers(USER_HEADER) user: string,
    @Body() body: { events?: CaptureInput[] } & Partial<CaptureInput>,
  ) {
    return this.api.submit(user, body);
  }

  @Post('admin/reset')
  @HttpCode(200)
  reset(@Headers(USER_HEADER) user: string) {
    return this.api.reset(user);
  }
}
