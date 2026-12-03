import { ControlLabsRepository } from './repositories/control-labs.repository';
import { ControlLabsService } from './services/control-labs.service';

const repository = new ControlLabsRepository();

export const controlLabsService = new ControlLabsService(repository);