/**
 * 冒烟验收脚本：auth → child → task → answer → point 全链路。
 * 验证：积分幂等、日上限、错误码结构化映射（401/403/404 不成 500）、C 端不下发 answer/explanation。
 * 运行：BASE_URL=http://127.0.0.1:3000 npx tsx test/smoke.ts
 */
import { PrismaClient } from '@prisma/client';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const prisma = new PrismaClient();

let passed = 0;
let failed = 0;
const ok = (s: number) => s >= 200 && s < 300;
function check(name: string, cond: boolean, extra?: unknown) {
  if (cond) {
    passed++;
    console.log(`  ✅ ${name}`);
  } else {
    failed++;
    console.error(`  ❌ ${name}`, extra ?? '');
  }
}

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { _raw: text };
  }
  return { status: res.status, json };
}

async function main() {
  // 每次用新手机号，绕开 OTP 60s 频率限制，保证脚本可重复运行
  const phone = '139' + String(Math.floor(10000000 + Math.random() * 89999999));

  console.log('\n[1] 错误码结构化映射：未授权应返回 401/UNAUTHORIZED，不能是 500');
  {
    const r = await call('GET', '/api/points/balance');
    check('无 token 访问受保护接口 → HTTP 401', r.status === 401, r);
    check('响应 code === UNAUTHORIZED', r.json?.code === 'UNAUTHORIZED', r.json);
  }
  {
    const r = await call('GET', '/api/does-not-exist');
    check('未知路由 → HTTP 404', r.status === 404, r);
    check('未知路由 code === RESOURCE_NOT_FOUND', r.json?.code === 'RESOURCE_NOT_FOUND', r.json);
  }

  console.log('\n[2] OTP 登录');
  let token = '';
  let accountId = '';
  {
    const s = await call('POST', '/api/auth/otp/send', { phone, scene: 'login' });
    check('otp/send → 200', ok(s.status), s);
    check('otp/send 返回 sent + devCode 123456', s.json?.data?.sent === true && s.json?.data?.devCode === '123456', s.json?.data);

    const v = await call('POST', '/api/auth/otp/verify', { phone, code: '123456', scene: 'login', nickname: '冒烟家长' });
    check('otp/verify → 200', ok(v.status), v);
    check('返回 accessToken', !!v.json?.data?.accessToken, v.json?.data);
    token = v.json?.data?.accessToken;
    accountId = v.json?.data?.account?.id;
    check('返回 account.id', !!accountId, v.json?.data);
  }

  console.log('\n[3] 儿童建档（自动生成 parent_settings + 孩子级积分规则）');
  let childId = '';
  {
    const r = await call('POST', '/api/children', { nickname: '小芽', birthMonth: '2021-06', preset: 'std' }, token);
    check('POST /children → 200', ok(r.status), r);
    check('返回 child.id', !!r.json?.data?.child?.id, r.json?.data);
    childId = r.json?.data?.child?.id;
    check('ageBand 属于 l1/l2/l3', ['l1', 'l2', 'l3'].includes(r.json?.data?.ageBand), r.json?.data);

    const rules = await call('GET', `/api/points/rules?childId=${childId}`, undefined, token);
    const events = (rules.json?.data?.rules ?? []).map((x: any) => x.event);
    check('孩子级规则已生成（含 task_done / answer_correct）', events.includes('task_done') && events.includes('answer_correct'), events);
  }

  console.log('\n[4] 今日任务生成（依赖 published 内容）');
  let items: any[] = [];
  let firstItemId = '';
  let firstContentId = '';
  {
    const r = await call('GET', `/api/tasks/today?childId=${childId}`, undefined, token);
    check('GET /tasks/today → 200', ok(r.status), r);
    items = r.json?.data?.items ?? [];
    check('任务项数量 >= 1（4 科目各一）', items.length >= 1, `items=${items.length}`);
    check('任务项含 contentIds', items.every((it) => Array.isArray(it.contentIds) && it.contentIds.length > 0), items[0]);
    firstItemId = items[0]?.id;
    firstContentId = items[0]?.contentIds?.[0];
    // C 端不泄露答案：任务响应里不应出现 answer / explanation 字段
    const raw = JSON.stringify(r.json);
    check('任务响应不含 answer/explanation 字段', !raw.includes('"answer"') && !raw.includes('"explanation"'), 'leak detected');
  }

  console.log('\n[5] 答题判分 + answer_correct 发豆');
  const correctAnswer = await prisma.contentUnit.findUnique({ where: { id: firstContentId }, select: { answer: true } });
  {
    const r = await call('POST', '/api/answers', {
      childId, contentUnitId: firstContentId, scene: 'task', refId: 'smoke-1', attempt: 1, answer: correctAnswer?.answer,
    }, token);
    check('提交正确答案 → 200', ok(r.status), r);
    check('isCorrect === true', r.json?.data?.isCorrect === true, r.json?.data);
    check('答题响应不含 answer/explanation', !JSON.stringify(r.json).includes('"answer"') && !JSON.stringify(r.json).includes('"explanation"'));

    const bal = await call('GET', `/api/points/balance?childId=${childId}`, undefined, token);
    check('答对后余额 = 1（answer_correct）', bal.json?.data?.balance === 1, bal.json?.data);
  }

  console.log('\n[6] 幂等：重复提交同一答题不重复发豆');
  {
    const r = await call('POST', '/api/answers', {
      childId, contentUnitId: firstContentId, scene: 'task', refId: 'smoke-1', attempt: 1, answer: correctAnswer?.answer,
    }, token);
    check('重复提交 → 200（幂等重放）', ok(r.status), r);
    const bal = await call('GET', `/api/points/balance?childId=${childId}`, undefined, token);
    check('余额仍为 1（未重复入账）', bal.json?.data?.balance === 1, bal.json?.data);
  }

  console.log('\n[7] 答错不发豆');
  {
    const wrong = correctAnswer?.answer === 'A' ? 'B' : 'A';
    const r = await call('POST', '/api/answers', {
      childId, contentUnitId: firstContentId, scene: 'task', refId: 'smoke-1', attempt: 2, answer: wrong,
    }, token);
    check('答错 isCorrect === false', r.json?.data?.isCorrect === false, r.json?.data);
    const bal = await call('GET', `/api/points/balance?childId=${childId}`, undefined, token);
    check('答错后余额仍为 1', bal.json?.data?.balance === 1, bal.json?.data);
  }

  console.log('\n[8] 标记任务项完成 → task_done 发豆 + 幂等');
  {
    const before = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    const r = await call('POST', `/api/tasks/${childId}/items/${firstItemId}/done`, undefined, token);
    check('mark done → 200', ok(r.status), r);
    const after = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    check(`完成一个任务项余额 +4（task_done）：${before} → ${after}`, after === before + 4, { before, after });

    // 幂等：重复标记不重复发豆
    const r2 = await call('POST', `/api/tasks/${childId}/items/${firstItemId}/done`, undefined, token);
    check('重复 mark done → 200（幂等）', ok(r2.status), r2);
    const after2 = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    check('重复标记余额不变', after2 === after, { after, after2 });
  }

  console.log('\n[9] 全部完成 → all_tasks_done 发豆');
  {
    const before = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    let newlyDone = 0;
    for (const it of items) {
      if (it.id === firstItemId) continue;
      await call('POST', `/api/tasks/${childId}/items/${it.id}/done`, undefined, token);
      newlyDone++;
    }
    const after = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    const expected = before + 4 * newlyDone + 8; // 每个 task_done +4，全部完成再 +8
    check(`全部完成：余额 ${before} → ${after}（期望 ${expected} = +4*${newlyDone} +8 all_tasks_done）`, after === expected, { before, after, expected });
  }

  console.log('\n[10] 全局日上限（std=50）');
  {
    const cur = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    const need = 50 - cur;
    if (need > 0) {
      const g = await call('POST', '/api/points/grant', { childId, amount: need, requestId: 'cap-fill', note: 'fill to cap' }, token);
      check(`手动发放 ${need} 到上限 → granted`, g.json?.data?.granted === true, g.json?.data);
    }
    const atCap = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    check('余额达到全局上限 50', atCap === 50, { atCap });

    const g2 = await call('POST', '/api/points/grant', { childId, amount: 1, requestId: 'cap-overflow', note: 'over cap' }, token);
    check('超出上限发放 → granted false（静默跳过）', g2.json?.data?.granted === false, g2.json?.data);
    const still = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    check('余额仍为 50（未超额）', still === 50, { still });

    // 幂等：重复同一笔 manual grant 不重复入账
    const g3 = await call('POST', '/api/points/grant', { childId, amount: need, requestId: 'cap-fill', note: 'fill to cap' }, token);
    const rep = (await call('GET', `/api/points/balance?childId=${childId}`, undefined, token)).json.data.balance;
    check('重复 manual grant（同 requestId）余额不变', rep === 50, { rep, g3data: g3.json?.data });
  }

  console.log('\n[11] 流水校验：余额链连续、无重复 eventId、answer_correct 仅一条');
  {
    const r = await call('GET', `/api/points/ledger?childId=${childId}&pageSize=50`, undefined, token);
    const ledgers: any[] = r.json?.data?.items ?? [];
    check('能查到流水', ledgers.length > 0, `count=${ledgers.length}`);
    // 按 id 升序校验 balanceAfter 链
    const sorted = [...ledgers].sort((a, b) => Number(a.id) - Number(b.id));
    let chainOk = true;
    let prev = 0;
    for (const l of sorted) {
      if (l.balanceAfter !== prev + l.delta) { chainOk = false; break; }
      prev = l.balanceAfter;
    }
    check('balanceAfter 链连续（每笔 = 上笔 + delta）', chainOk, sorted);
    check('最末 balanceAfter = 当前余额 50', sorted[sorted.length - 1]?.balanceAfter === 50, sorted[sorted.length - 1]);

    const ids = ledgers.map((l) => l.eventId);
    check('eventId 无重复（幂等防线）', new Set(ids).size === ids.length, ids);
    const correctCount = ledgers.filter((l) => l.event === 'answer_correct').length;
    check('answer_correct 仅 1 条（重放未重复入账）', correctCount === 1, { correctCount });
  }

  console.log(`\n==== 冒烟结果：${passed} passed, ${failed} failed ====`);
  if (failed > 0) process.exit(1);
}

main()
  .catch((e) => { console.error('smoke crashed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
