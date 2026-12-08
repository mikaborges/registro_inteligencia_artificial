import { BadRequestException, PipeTransform } from '@nestjs/common';

export class CasoDeUsoIdPipe implements PipeTransform<number, number> {
  transform(id: number) {
    if (id < 1 || id > 2147483647) {
      throw new BadRequestException('ID do caso de uso fora do intervalo permitido');
    }
    return id;
  }
}
