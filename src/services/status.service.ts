import { GraduationStatus, PrismaClient } from "@prisma/client";


const prisma = new PrismaClient();

export const updateGraduationStatus = async (
  id: string,
  status: GraduationStatus
) => {
  const entry = await prisma.graduationEntry.findUnique({
    where: { id },
  });

  if (!entry) {
    throw new Error('Graduation entry not found');
  }

  // Sadece APPROVED statüsündeki başvurular tamamlanabilir veya reddedilebilir
  if (entry.status !== GraduationStatus.APPROVED) {
    throw new Error('Only APPROVED entries can be completed or rejected.');
  }

  const updated = await prisma.graduationEntry.update({
    where: { id },
    data: {
      status: status,
    },
  });

  return updated;
};