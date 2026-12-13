import { harnessGenerate } from './agent-generate.js';
import { readStore, writeStore } from './store.js';
import { analyzeParticipation } from './review-participation.js';
import { diskPeekView } from './content-cache.js';
import { getPasted } from './pasted.js';
import { SPROUT_TEMPLATE } from './sprout-template.js';
const MAX_MATERIAL_CHARS = 60_000;
/** 可视化声明的统一规范：模型自己按分析意图选图型，但数据必须来自素材 */
const VIZ_GUIDE = [
    '【可视化声明（可选，鼓励使用）】',
    '在正文任意位置插入 ```viz 代码块即可出图（不写就只按文字排版，不会扣分）。JSON 字段：type / title / subtitle / note / data / items / columns / rows。',
    '可用图型：bar 条形、column 柱形、donut 环图、pie 饼图、line 折线、area 面积、treemap 矩形树图、flow 流程图、arch 架构图、fishbone 鱼骨、mindmap 思维导图、quadrant 四象限、network 关系网络、sankey 桑基、venn 韦恩、table 表格、metrics 指标卡。',
    '选型规范：时间趋势用 line/area；分类比较用 column/bar；整体占比（≤5 类）用 pie/donut；层级占比用 treemap；步骤与顺序用 flow；分层结构与系统架构用 arch；根因分析用 fishbone；知识结构用 mindmap；二维定位（如重要-紧急、风险-收益）用 quadrant；实体关联用 network；加权流向用 sankey；集合交集用 venn；精确查阅用 table；关键指标用 metrics。',
    '铁律：图表里的每个数字都必须来自素材或本机统计，禁止编造；数值写成数字类型，不带百分号、千分位和单位；素材支持不了就只用文字，不要硬凑图。'
].join('\n');
/** 每种产出建议的图型（写进系统提示，让模型知道哪里最该出图） */
const VIZ_HINT = {
    insight: '建议：可改进点用 fishbone（按成因归类）；参与者贡献用 bar（本机统计）；沟通进程若有时间点可考虑 flow。',
    'minutes-company': '建议：讨论要点若涉及流程/分工用 flow 或 arch（有层级时）；待办事项用 table；关键结论数字用 metrics。',
    'minutes-investor': '建议：关键经营数据用 metrics；多期对比用 column/line；业务结构占比用 donut/treemap；标的对比可用 quadrant。',
    review: '建议：会议进程用 flow；问题归因用 fishbone；优先级判断用 quadrant；来源构成已自动成图，不必重复。',
    qa: '建议：问答清单已自动排版，只有统计各提问人问题数时才用 bar/table。',
    sprout: '本次产出为「发芽报告」：输出是填充好的完整 HTML（见任务说明），不要使用 ```viz 代码块。'
};
export const OUTPUT_DEFS = {
    insight: {
        kind: 'insight',
        title: '会议洞察分析',
        system: [
            '你是一名沟通行为分析师，分析这场会的「沟通方式」——和会议内容复盘（复盘报告）是两回事。',
            '分析维度：冲突回避（有没有该说没说的分歧）、发言占比是否失衡、填充词与犹豫、积极倾听（有没有回应与追问）、引导风格（谁在带节奏、怎么带）。',
            '硬约束：',
            '1. 发言次数、时长占比、谁没说话这类数字，只能用材料里【本机统计】给出的数据，绝不自己算、绝不编；没有统计就写「材料未提及」。',
            '2. 行为判断（回避/倾听/引导风格）必须引用具体原话或时间点做依据，写成「【引用】…」；你的推断写成「【推断·中】…」并带置信度。',
            '3. 每条改进建议要落到下一场会能做的具体动作，不写空泛评价；',
            '4. 材料不足时少写几条，并在「本次看不出的沟通问题」里写清缺什么（例如没有逐字稿就看不出填充词）。'
        ].join('\n'),
        sections: ['一句话画像', '沟通亮点', '可改进点', '下次会的具体动作', '本次看不出的沟通问题']
    },
    'minutes-company': {
        kind: 'minutes-company',
        title: '公司视角纪要',
        system: [
            '你是一名严谨的会议记录员，站在会议主办方（我们公司）的立场整理这场会。',
            '硬约束：',
            '1. 只写材料里出现的事实，不要推测、不要补充背景知识、不要给建议；',
            '2. 人名、数字、时间点必须与材料一致，材料没写的就写「材料未提及」；',
            '3. 不写客套话、不写「综上所述」，直接进结论。'
        ].join('\n'),
        sections: ['一句话结论', '讨论要点', '已确认事项', '待办（谁／何时）', '未决问题']
    },
    'minutes-investor': {
        kind: 'minutes-investor',
        title: '投资人视角纪要',
        system: [
            '你是一名买方研究员，站在与会投资人关注的角度整理这场会。',
            '硬约束：',
            '1. 只写材料里出现的事实；材料没有的数据一律写「材料未提及」；',
            '2. 重点抓：公司/标的的业务与财务信息、增长与风险、管理层口径与前后变化；',
            '3. 不写投资建议，只做信息归纳。'
        ].join('\n'),
        sections: ['一句话结论', '关键经营数据', '增长驱动', '风险与隐忧', '管理层原话要点', '待跟踪事项']
    },
    review: {
        kind: 'review',
        title: '复盘报告',
        system: [
            '你是一名会议复盘教练，帮主办方看清这场会开得怎么样。',
            '硬约束（必须遵守，违反即作废）：',
            '1. 每段信息必须标来源层级：引用（会上原话，用引号）、转写（转写文本归纳）、概括（你的归纳）、推断（你的判断，必须带置信度：高/中/低）。没有来源的内容不许出现。',
            '2. 只写材料里出现的事实；材料没写的写「材料未提及」，不要补背景、不要给建议。',
            '3. 涉及金额、比例、日期、时长时，要么能指回原话/时间点（标「引用」或「转写」），要么标「概括」；不要出现无出处的精确数字。',
            '4. 批评要具体到「哪一段、为什么」，不写空泛评价；建议要能落到下一场会的动作。',
            '5. 材料不足时不许硬凑：按「要点」少写几条，并在「本次拿不到的信息」里写清缺什么、怎么补。',
            '6. 每段开头必须带来源标记，用方括号：【引用】/【转写】/【概括】/【推断·高】/【推断·中】/【推断·低】。没有标记的段落视为不合格。'
        ].join('\n'),
        sections: ['一句话结论', '关键发现', '风险与分歧', '待办与责任人', '本次拿不到的信息', '来源说明']
    },
    qa: {
        kind: 'qa',
        title: '问答清单',
        system: [
            '你是一名会务助理，从这场会里把「有人问了什么、怎么答的」抽成一份清单。',
            '硬约束：',
            '1. 只收材料里真实出现的问答；没有问答就明确写「这场会没有形成问答」，不要编；',
            '2. 问题按材料出现顺序排列，答案只取材料原文要点；',
            '3. 材料里没有明确回答的问题，标成「未回答」。'
        ].join('\n'),
        sections: ['问答清单']
    },
    sprout: {
        kind: 'sprout',
        title: '发芽报告',
        system: [
            '你是一名跨学科深度分析师，执行「发芽报告」：把这场会议当作一个话题，从多学科视角挖掘意外洞见、故事连接和创作视角。',
            '产出结构（与发芽报告技能一致，六个部分都要有）：',
            '1. 核心洞察：一句话金句 + 为什么重要（2-3 段）；',
            '2. 学科视角分析：3-5 个学科（如认知心理学/哲学/教育学/社会学/历史），每个含核心问题、理论视角、代表人物；',
            '3. 相关故事：3-5 个意想不到的故事连接（历史事件/科学实验/思想实验/真实案例/经典文学），每个含梗概、与本场会的连接点、启发；',
            '4. 创作方向：3-5 个差异化写作角度，每个含切入点、论述路径、目标读者、可能标题；',
            '5. 跨学科连接：2-4 个学科交叉点及新视角；',
            '6. 深度思考：3-5 个开放性问题。',
            '硬约束：',
            '1. 分析的起点必须是这场会里真实讨论过的内容（引用素材中的具体说法做锚点），学科展开属于你的专业发挥；',
            '2. 不编造会上没说过的话；涉及会上事实时与材料一致；',
            '3. 内容要贴着这场会的主题走，不要写成泛泛的通用分析。'
        ].join('\n'),
        sections: []
    }
};
/** 生成时的完整系统提示：角色约束 + 可视化规范 + 该产出的图型建议 */
function systemPrompt(def) {
    return [def.system, VIZ_GUIDE, VIZ_HINT[def.kind]].join('\n');
}
/** 截断素材并标记；截断点在段落边界上，不切半句 */
export function trimMaterial(raw, source) {
    const text = String(raw || '').trim();
    if (text.length <= MAX_MATERIAL_CHARS) {
        return { text, source, truncated: false, chars: text.length };
    }
    const head = text.slice(0, MAX_MATERIAL_CHARS);
    const cut = Math.max(head.lastIndexOf('\n'), head.lastIndexOf('。'));
    const body = cut > MAX_MATERIAL_CHARS * 0.8 ? head.slice(0, cut + 1) : head;
    return {
        text: `${body}\n\n（说明：素材过长，只用了前 ${body.length} 字，之后的 ${text.length - body.length} 字没有参与生成。）`,
        source,
        truncated: true,
        chars: body.length
    };
}
function promptFor(def, material, meeting, review) {
    // 发芽报告走模板填充：给模型模板原文 + 填充规则，产出是完整 HTML 而非 Markdown
    if (def.kind === 'sprout') {
        return [
            `会议主题：${meeting.subject}`,
            `会议时间：${meeting.timeRange}`,
            `素材来源：${material.source === 'transcript' ? '逐字稿' : '腾讯智能纪要'}${material.truncated ? '（已截断）' : ''}`,
            '',
            '【一次生成任务，硬约束】',
            '1. 这是单次生成：不要调用任何 tm_* 工具、不要读文件、不要联网——素材已完整给在下面。',
            '2. 下面给你一份 HTML 模板，占位符用 {{大写名称}} 标注。把每个占位符替换成你的分析结果，输出**替换后的完整 HTML 文档**作为你的全部回复。',
            '3. 不要输出 Markdown、不要解释、不要用代码围栏包裹；回复必须以 <!DOCTYPE html> 开头、以 </html> 结尾。',
            '4. 模板的 <style> 与整体结构原样保留，只填内容；六个部分（核心洞察/学科视角/相关故事/创作方向/跨学科连接/深度思考）都要填，HTML 片段格式按模板里注释的 class 写（perspective-card、story-card、direction-card、connection-item、question-item）。',
            '5. {{REPORT_TITLE}} 起一个贴合这场会主题的报告标题（例如「谈判桌上的四个人」）；它是文档的大标题，务必填。{{SUBTITLE}} 写「{会议主题} · 多维发芽分析」；{{DATE}} 写会议日期。',
            '',
            '== HTML 模板开始 ==',
            SPROUT_TEMPLATE,
            '== HTML 模板结束 ==',
            '',
            '素材如下（原样，不要复述素材本身）：',
            '---',
            material.text,
            '---'
        ].join('\n');
    }
    const sourceLabel = material.providedByUser
        ? `用户提供的原文（${material.providedSource || '用户提供'}）`
        : material.source === 'transcript'
            ? '逐字稿'
            : '腾讯智能纪要';
    const reviewLines = def.kind === 'review' && review
        ? [
            `这场会判为「${review.typeName}」，用它的框架看：${review.frame.join('、')}`,
            review.degraded
                ? '这场会素材不足，用降级版：不要套框架，按要点写；缺什么写进「本次拿不到的信息」。'
                : '材料足够时才用上面的框架；某一项材料不够就少写，不要编。'
        ]
        : [];
    return [
        `会议主题：${meeting.subject}`,
        `会议时间：${meeting.timeRange}`,
        meeting.participants.length ? `参会人：${meeting.participants.join('、')}` : '参会人：材料未提及',
        `素材来源：${sourceLabel}${material.truncated ? '（已截断）' : ''}`,
        ...reviewLines,
        material.providedByUser
            ? '注意：素材来自用户自行提供，可能不是完整逐字稿；凡是材料里没写的内容一律不要补，宁可写「材料未提及」。'
            : '',
        '',
        '【一次生成任务，硬约束】',
        '1. 这是单次生成：不要调用任何 tm_* 工具、不要读文件、不要联网——素材已经完整给在下面，直接写报告。',
        '2. 最终正文只输出报告本身；不要出现任何过程叙述（例如「找到这场会了」「我去取统计」「按流程分析」这类话），报告从第一个段落标题开始。',
        '3. 发言人数、时长占比这类数字只能来自上方元信息或材料里的统计；没有就写「材料未提及」。',
        '',
        '请严格按下面这些段落输出，段落名用 Markdown 二级标题：',
        sectionsOf(def, review).map((s) => `## ${s}`).join('\n'),
        '',
        '素材如下（原样，不要复述素材本身）：',
        '---',
        material.text,
        '---'
    ]
        .filter((x) => x !== '')
        .join('\n');
}
/** 复盘的段落随判定与完整度变，不能写死五段 */
function sectionsOf(def, review) {
    if (def.kind !== 'review' || !review)
        return def.sections;
    if (review.degraded)
        return ['一句话结论', '要点', '本次拿不到的信息'];
    return ['一句话结论', '关键发现', ...review.frame, '风险与分歧', '待办与责任人', '本次拿不到的信息', '来源说明'];
}
/**
 * 是否有一份产出正在生成。
 * 生成会话里的模型如果再调 tm_meeting_brief 会形成嵌套生成
 * （实测：一次点击三层会话、额度翻倍、外层等到超时）——提示词约束不够硬，
 * 工具层用这个开关挡住重入：正在生成时 brief 工具直接拒绝。
 */
let harnessRunning = false;
export function isGenerating() {
    return harnessRunning;
}
/** 本机参与者统计段（与 routes 的旧实现同一格式；数字只来自本机逐字稿，零接口） */
function participationSection(meetingId) {
    try {
        const st = readStore();
        const pasted = getPasted(meetingId, 'transcript');
        const view = (diskPeekView(`${meetingId}:transcript`) ?? {});
        const chunks = pasted ? [{ text: pasted.text }] : Array.isArray(view.chunks) ? view.chunks : [];
        const roster = (st.localParticipants[`people:${meetingId}`] ?? []).map((n) => ({
            key: `local:${n}`,
            nickname: n,
            fromLocal: true
        }));
        const p = analyzeParticipation(chunks, roster);
        if (!p.totalChunks)
            return '';
        const lines = ['', '## 参与者贡献（本机统计，非模型推断）', ''];
        if (p.rosterMissing) {
            lines.push('说明：本机没有参会人名单，只能按逐字稿里出现的发言人统计；名单缺失不影响发言分布。', '');
        }
        for (const r of p.rows) {
            lines.push(`- ${r.speaker}：${r.chunks} 段 · ${r.chars} 字 · 占比 ${Math.round(r.share * 100)}%`);
        }
        if (p.silent.length)
            lines.push('', `名单内未发声：${p.silent.join('、')}`);
        return lines.join('\n');
    }
    catch {
        return '';
    }
}
export async function generateOutput(args) {
    const def = OUTPUT_DEFS[args.kind];
    if (!def)
        return { ok: false, message: '不认识的产出类型。' };
    if (!args.material.text.trim()) {
        return { ok: false, message: '这场会没有可用的素材（既没有逐字稿，也没有智能纪要），生成不了。' };
    }
    // 生成统一走 DSH agent harness（真会话 + 工具/多步能力），不再静默降级到单发模型。
    // 失败就明确报错，不偷偷换成 ctx.llm.stream。
    harnessRunning = true;
    let r;
    try {
        r = await harnessGenerate(args.ctx, {
            agentPreset: args.agentPreset,
            system: systemPrompt(def),
            prompt: promptFor(def, args.material, args.meeting, args.review),
            signal: args.signal,
            // 长会（几万字逐字稿）+ 爱思考的模型：实测 5 分钟才刚写完。
            // 给 10 分钟上限，但等待是「安静即返回」，模型一结束就拿结果，不会真等满。
            timeoutMs: 600_000
        });
    }
    finally {
        harnessRunning = false;
    }
    if (!r.ok)
        return { ok: false, message: r.message || '生成失败' };
    // 发芽报告的产出就是一份完整 HTML：剥离模型可能加的代码围栏，校验完整性，
    // 不套 Markdown 头（模板自带页眉页脚），出处记录写进 HTML 注释。
    if (args.kind === 'sprout') {
        let html = r.text.trim();
        const fence = /^```(?:html)?\s*\n([\s\S]*?)\n```\s*$/.exec(html);
        if (fence)
            html = fence[1].trim();
        if (!/<\/html>/i.test(html)) {
            return { ok: false, message: '模型没有返回完整的 HTML（缺 </html> 结尾），点「重新生成」再试一次。' };
        }
        if (!/^<!doctype html>/i.test(html)) {
            // 有的模型会省掉 doctype，补一个保证标准模式渲染
            html = `<!DOCTYPE html>\n${html}`;
        }
        const provenance = `<!-- 会议：${args.meeting.subject} · 模型：${r.model || '未知'} · 生成于 ${new Date().toISOString()} -->`;
        const view = {
            kind: 'sprout',
            text: html.replace(/<\/head>/i, `${provenance}\n</head>`),
            source: args.material.source,
            generatedAt: new Date().toISOString(),
            model: r.model,
            truncated: args.material.truncated
        };
        writeStore((d) => {
            d.outputs[`${args.meetingId}:sprout`] = view;
        });
        return { ok: true, output: view, message: r.message || '已生成。' };
    }
    // 复盘 / 洞察的「参与者贡献」用本机统计拼进产出：数字必须准，不让模型算。
    // 放在 generateOutput 里而不是调用方：工具路径（tm_meeting_brief）与面板路径都要有这段，
    // 只挂在面板路径时，工具路径生成的产出会永远缺参与者统计（实测踩过）。
    let bodyText = r.text;
    if (args.kind === 'insight' || args.kind === 'review') {
        bodyText += participationSection(args.meetingId);
    }
    const header = [
        `# ${def.title}`,
        '',
        `> ${args.meeting.subject} · ${args.meeting.timeRange}`,
        `> 素材：${args.material.providedByUser
            ? `据用户提供的原文生成（${args.material.providedSource || '用户提供'}）`
            : args.material.source === 'transcript'
                ? '逐字稿'
                : '腾讯智能纪要'}${args.material.truncated ? '（已截断）' : ''} · 模型：${r.model || '未知'} · 生成方式：DSH 助手会话`,
        ''
    ].join('\n');
    const view = {
        kind: args.kind,
        text: `${header}${bodyText}`,
        source: args.material.source,
        generatedAt: new Date().toISOString(),
        model: r.model,
        truncated: args.material.truncated,
        reviewType: args.review?.type,
        reviewDegraded: args.review?.degraded
    };
    writeStore((d) => {
        d.outputs[`${args.meetingId}:${args.kind}`] = view;
    });
    return { ok: true, output: view, message: r.message || '已生成。' };
}
export function listOutputs(meetingId) {
    const store = readStore();
    const out = {};
    for (const kind of Object.keys(OUTPUT_DEFS)) {
        const hit = store.outputs[`${meetingId}:${kind}`];
        if (hit)
            out[kind] = hit;
    }
    return out;
}
export function deleteOutput(meetingId, kind) {
    const key = `${meetingId}:${kind}`;
    if (!readStore().outputs[key])
        return false;
    writeStore((d) => {
        delete d.outputs[key];
    });
    return true;
}
/**
 * 写入一份产出（供 AI 对话工具回写）。
 * 模型字段标成「DSH 会话」，与插件内生成的区分开；来源按素材类型标注。
 */
export function writeOutput(meetingId, kind, text, source = 'transcript') {
    const body = String(text ?? '').trim();
    if (!body)
        return;
    const view = {
        kind,
        text: body,
        source,
        generatedAt: new Date().toISOString(),
        model: 'DSH 会话',
        truncated: false
    };
    writeStore((d) => {
        d.outputs[`${meetingId}:${kind}`] = view;
    });
}
/** 把已生成的产出拼成给工具返回值用的文本 */
export function outputAsText(view) {
    return view.text;
}
