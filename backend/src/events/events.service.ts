import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
  ) {}

  findAll() {
    return this.eventRepository.find({ order: { createdAt: 'DESC' } });
  }

  async create(data: { name: string; slug: string }) {
    const event = this.eventRepository.create({
      name: data.name,
      slug: data.slug,
    });
    return this.eventRepository.save(event);
  }

  findBySlugWithMatches(slug: string) {
    return this.eventRepository.findOne({
      where: { slug },
      relations: {
        matches: {
          playerStats: true,
        },
      },
      order: {
        matches: {
          finishedAt: 'DESC',
        },
      },
    });
  }
}
