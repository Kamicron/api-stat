import { Body, Controller, Get, Post } from '@nestjs/common';
import { EventsService } from './events.service';

class CreateEventDto {
  name: string;
  slug: string;
}

@Controller('admin/events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  findAll() {
    return this.eventsService.findAll();
  }

  @Post()
  create(@Body() body: CreateEventDto) {
    return this.eventsService.create(body);
  }
}
