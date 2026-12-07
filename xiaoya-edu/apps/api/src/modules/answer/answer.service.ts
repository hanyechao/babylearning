import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { BusinessException } from '../../common/errors/business.exception';
import { PointService } from '../point/point.service';
import { assertChildOwned } from '../../common/util/ownership';
import { startOfBusinessDay } from '../../common/util/business-day';
import type { SubmitAnswerDto } from './answer.dto';

const MASTERY_STEP = 0.15;
const MASTERY_FLOOR_STEP = 0.1;

@Injectable()
export class AnswerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly point: PointService,
  ) {}

  async submit(userId: string, dto: SubmitAnswerDto) {
    await assertChildOwned(this.prisma, dto.childId, userId);

    // C 端不下发 answer/explanation：仅取判分所需字段
    const cu = await this.prisma.contentUnit.findFirst({
      where: { id: dto.contentUnitId, status: 'published', deletedAt: null },
      select: { id: true, kpId: true, answer: true },
    });
    if (!cu) throw new BusinessException('CONTENT_UNAVAILABLE', 'content not found or unavailable');

    const attempt = dto.attempt ?? 1;
    const isCorrect = JSON.stringify(dto.answer) === JSON.stringify(cu.answer);

    // 写入答题记录，唯一键冲突视为幂等重放
    try {
      await this.prisma.answerRecord.create({
        data: {
          childId: dto.childId,
          contentUnitId: dto.contentUnitId,
          scene: dto.scene,
          refId: dto.refId,
          attempt,
          isCorrect,
          costMs: dto.costMs ?? 0,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        // 幂等重放：返回已有结果，不触发副作用
        const existing = await this.prisma.answerRecord.findUnique({
          where: { childId_contentUnitId_scene_refId_attempt: { childId: dto.childId, contentUnitId: dto.contentUnitId, scene: dto.scene, refId: dto.refId, attempt } },
        });
        return this.buildResult(existing?.isCorrect ?? isCorrect, dto.childId, cu.kpId, attempt);
      }
      throw e;
    }

    await this.updateMastery(dto.childId, cu.kpId, isCorrect);
    await this.updateWrongQuestion(dto.childId, dto.contentUnitId, isCorrect);

    if (isCorrect) {
      await this.point.grant({
        childId: dto.childId,
        event: 'answer_correct',
        eventId: `answer:${dto.childId}:${dto.contentUnitId}:${dto.scene}:${dto.refId}:${attempt}`,
        refType: 'answer',
        refId: dto.refId,
      });
    }

    return this.buildResult(isCorrect, dto.childId, cu.kpId, attempt);
  }

  private async updateMastery(childId: string, kpId: string, correct: boolean) {
    const cur = await this.prisma.childKnowledgeState.upsert({
      where: { childId_kpId: { childId, kpId } },
      create: { childId, kpId, mastery: 0, state: 'unknown', correctTotal: 0, wrongTotal: 0 },
      update: {},
    });
    const wasMastered = cur.state === 'mastered';
    let m = Number(cur.mastery);
    m = correct ? Math.min(1, m + MASTERY_STEP) : Math.max(0, m - MASTERY_FLOOR_STEP);
    const state = m >= 0.8 ? 'mastered' : m > 0 ? 'learning' : 'unknown';
    const nextReviewAt = correct ? null : new Date(startOfBusinessDay().getTime() + 86400000);

    await this.prisma.childKnowledgeState.update({
      where: { childId_kpId: { childId, kpId } },
      data: {
        mastery: m,
        state,
        correctTotal: { increment: correct ? 1 : 0 },
        wrongTotal: { increment: correct ? 0 : 1 },
        nextReviewAt,
      },
    });

    // 首次达到掌握 → 发放 kp_first_master（幂等）
    if (!wasMastered && state === 'mastered') {
      await this.point.grant({ childId, event: 'kp_first_master', eventId: `kp_master:${childId}:${kpId}`, refType: 'kp', refId: kpId });
    }
  }

  private async updateWrongQuestion(childId: string, contentUnitId: string, correct: boolean) {
    if (!correct) {
      const nextDue = new Date(startOfBusinessDay().getTime() + 86400000);
      await this.prisma.wrongQuestion.upsert({
        where: { childId_contentUnitId: { childId, contentUnitId } },
        create: { childId, contentUnitId, errorCount: 1, status: 'open', nextDueAt: nextDue },
        update: { errorCount: { increment: 1 }, status: 'open', nextDueAt: nextDue },
      });
    } else {
      await this.prisma.wrongQuestion.updateMany({
        where: { childId, contentUnitId, status: 'open' },
        data: { status: 'resolved', resolvedAt: new Date() },
      });
    }
  }

  private async buildResult(isCorrect: boolean, childId: string, kpId: string, attempt: number) {
    const st = await this.prisma.childKnowledgeState.findUnique({ where: { childId_kpId: { childId, kpId } }, select: { mastery: true, state: true } });
    return {
      isCorrect,
      attempt,
      mastery: st ? Number(st.mastery) : 0,
      state: st?.state ?? 'unknown',
    };
  }
}
