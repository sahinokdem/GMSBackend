import { GraduationStatus } from "@prisma/client";
import { UpdateGraduationStatusDto } from "../dtos/updateGraduation.dto";
import { updateGraduationStatus } from "../services/status.service";
import { Request, Response } from "express";


export const updateGraduationStatusHandler = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id;
  const dto: UpdateGraduationStatusDto = req.body;

  if (![GraduationStatus.COMPLETED, GraduationStatus.REJECTED].includes(dto.status)) {
    res.status(400).json({ message: 'Status must be COMPLETED or REJECTED' });
    return;  // kesinlikle return ekle
  }

  try {
    const updatedEntry = await updateGraduationStatus(id, dto.status);
    res.status(200).json(updatedEntry);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};
