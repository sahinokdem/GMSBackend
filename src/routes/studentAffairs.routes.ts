import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { Role } from "@prisma/client";
import { updateGraduationStatusHandler } from "../controllers/status.controller";


const router = Router();

router.use(authMiddleware);
router.use(authorize([Role.STUDENT_AFFAIRS]));

/**
 * @swagger
 * /api/student-affairs/{id}/status:
 *   patch:
 *     summary: Update graduation status to COMPLETED or REJECTED
 *     tags:
 *       - Graduation
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [COMPLETED, REJECTED]
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       404:
 *         description: Graduation entry not found
 */

router.patch(
  '/:id/status',
  authMiddleware,
  authorize(['STUDENT_AFFAIRS']),
  updateGraduationStatusHandler
);

export default router;