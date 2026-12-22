
import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { CatalogueService } from './catalogue.service';
import { GetFragrancesDto } from './dto/get-fragrances.dto';

@Controller()
export class CatalogueController {
  constructor(private readonly catalogueService: CatalogueService) {}

  @Get('brands')
  getBrands() {
    return this.catalogueService.getBrands();
  }

  @Get('brands/:id')
  getBrandById(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogueService.getBrandById(id);
  }

  @Get('notes')
  getNotes() {
    return this.catalogueService.getNotes();
  }

  @Get('fragrances')
  getFragrances(@Query() query: GetFragrancesDto) {
    return this.catalogueService.getFragrances(query);
  }

  @Get('fragrances/:id')
  getFragranceById(@Param('id', ParseUUIDPipe) id: string) {
    return this.catalogueService.getFragranceById(id);
  }
}
