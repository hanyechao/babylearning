import { PrismaClient } from '@prisma/client';
import { rulesForPreset } from '@xiaoya/shared';

const prisma = new PrismaClient();

/** 由任意字符串生成稳定的 v4 风格 UUID，保证 seed 可重复执行（upsert 命中同一行） */
function stableUuid(seed: string): string {
  let state = 0x9e3779b9;
  for (let i = 0; i < seed.length; i++) {
    state = (Math.imul(state ^ seed.charCodeAt(i), 16777619)) >>> 0;
  }
  let hex = '';
  for (let i = 0; i < 8; i++) {
    state = (Math.imul(state, 1103515245) + 12345) & 0x7fffffff;
    hex += state.toString(16).padStart(8, '0');
  }
  // 打上 v4 / variant 标记，使其形态合法
  hex = hex.slice(0, 12) + '4' + hex.slice(13, 16) + '8' + hex.slice(17, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

const SUBJECTS = [
  { code: 'literacy', name: '识字', iconCode: 'book', color: '#FF6B6B', sort: 1 },
  { code: 'numeracy', name: '数感', iconCode: 'calculator', color: '#4ECDC4', sort: 2 },
  { code: 'english', name: '英语', iconCode: 'chat', color: '#45B7D1', sort: 3 },
  { code: 'general', name: '通识', iconCode: 'compass', color: '#FFA94D', sort: 4 },
] as const;

const AGE_BANDS = ['l1', 'l2', 'l3'] as const;
const OPTIONS = [
  { key: 'A', text: '选项 A' },
  { key: 'B', text: '选项 B' },
  { key: 'C', text: '选项 C' },
];

async function seedContent() {
  for (const s of SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: { code: s.code },
      update: { name: s.name, iconCode: s.iconCode, color: s.color, sort: s.sort, status: 'published' },
      create: { ...s, status: 'published' },
    });

    const kps = [];
    for (let k = 1; k <= 2; k++) {
      const code = `${s.code}_kp${k}`;
      const kp = await prisma.knowledgePoint.upsert({
        where: { subjectId_code: { subjectId: subject.id, code } },
        update: { label: `${s.name}知识点${k}` },
        create: { subjectId: subject.id, code, label: `${s.name}知识点${k}` },
      });
      kps.push(kp);
    }

    for (const ab of AGE_BANDS) {
      const stage = await prisma.stage.upsert({
        where: { subjectId_ageBand_seq: { subjectId: subject.id, ageBand: ab, seq: 1 } },
        update: { name: `${s.name}·${ab}阶段`, status: 'published' },
        create: { subjectId: subject.id, ageBand: ab, seq: 1, name: `${s.name}·${ab}阶段`, status: 'published' },
      });

      const unit = await prisma.unit.upsert({
        where: { stageId_seq: { stageId: stage.id, seq: 1 } },
        update: { name: `${s.name}·${ab}单元1`, status: 'published' },
        create: {
          stageId: stage.id,
          seq: 1,
          name: `${s.name}·${ab}单元1`,
          kpIds: [kps[0].id],
          estMinutes: 10,
          difficulty: 1,
          status: 'published',
        },
      });

      for (let c = 0; c < 3; c++) {
        const cuId = stableUuid(`cu:${unit.id}:${c}`);
        const answer = ['A', 'B', 'C'][c];
        const base = {
          kpId: kps[c % kps.length].id,
          subjectCode: s.code,
          ageBand: ab,
          type: 'pick_one',
          stem: { question: `${s.name}·${ab} 第${c + 1}题` },
          answer,
          options: OPTIONS,
          status: 'published' as const,
        };
        await prisma.contentUnit.upsert({
          where: { id: cuId },
          update: base,
          create: { id: cuId, unitId: unit.id, ...base },
        });
      }
    }
  }
}

/** 全局默认积分规则（childId = null，std 预设）；幂等：已存在则更新关键字段 */
async function seedGlobalPointRules() {
  const tmpl = rulesForPreset('std');
  for (const r of tmpl) {
    const exist = await prisma.pointRule.findFirst({ where: { childId: null, event: r.event } });
    const data = {
      value: r.value,
      dailyCap: r.dailyCap,
      multiplier: r.multiplier,
      enabled: r.enabled,
      preset: 'std' as const,
    };
    if (exist) {
      await prisma.pointRule.update({ where: { id: exist.id }, data });
    } else {
      await prisma.pointRule.create({ data: { childId: null, event: r.event, ...data } });
    }
  }
}

async function main() {
  console.log('🌱 seeding content...');
  await seedContent();
  console.log('🌱 seeding global point rules (std)...');
  await seedGlobalPointRules();

  const counts = {
    subjects: await prisma.subject.count(),
    stages: await prisma.stage.count(),
    units: await prisma.unit.count(),
    contentUnits: await prisma.contentUnit.count({ where: { status: 'published' } }),
    globalRules: await prisma.pointRule.count({ where: { childId: null } }),
  };
  console.log('✅ seed done:', counts);
}

main()
  .catch((e) => {
    console.error('❌ seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
