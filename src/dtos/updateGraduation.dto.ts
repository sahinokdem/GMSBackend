import { GraduationStatus } from '../enums/enums';

export interface UpdateGraduationStatusDto {
  status: GraduationStatus.COMPLETED | GraduationStatus.REJECTED;
}
