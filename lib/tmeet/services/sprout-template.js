/**
 * 发芽报告 HTML 模板（原样内嵌，来自 sprout-report-1.0.0 技能包的 template.html）。
 *
 * 为什么内嵌而不是运行时读文件：插件的 lib 目录位置随宿主安装方式变化，
 * 内嵌后生成链路零文件 IO；模板无反引号、无插值语法，可安全放进 TS 模板字符串。
 * 占位符由生成会话里的模型按任务说明填充，服务端只做围栏剥离与完整性校验。
 */
export const SPROUT_TEMPLATE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>发芽报告 · {{REPORT_TITLE}}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@300;400;500;600&display=swap');

  :root {
    --bg: #fafaf8;
    --surface: #ffffff;
    --text: #1a1a1a;
    --text-muted: #6b6b6b;
    --accent: #2563eb;
    --accent-light: #dbeafe;
    --border: #e8e8e8;
    --shadow: 0 2px 8px rgba(0,0,0,0.04);
    --shadow-hover: 0 4px 16px rgba(0,0,0,0.08);
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.8;
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 60px 40px;
  }

  @media (max-width: 768px) {
    .container {
      padding: 40px 20px;
    }
  }

  header {
    text-align: center;
    margin-bottom: 80px;
    padding-bottom: 60px;
    border-bottom: 1px solid var(--border);
  }

  .logo {
    font-size: 48px;
    margin-bottom: 20px;
    opacity: 0.9;
  }

  h1 {
    font-family: 'Noto Serif SC', serif;
    font-size: 2.5rem;
    font-weight: 700;
    letter-spacing: -0.5px;
    margin-bottom: 16px;
    color: var(--text);
  }

  .subtitle {
    font-size: 1.1rem;
    color: var(--text-muted);
    font-weight: 300;
    letter-spacing: 0.5px;
  }

  .meta {
    margin-top: 24px;
    font-size: 0.9rem;
    color: var(--text-muted);
  }

  section {
    margin-bottom: 80px;
    animation: fadeIn 0.6s ease-in;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  h2 {
    font-family: 'Noto Serif SC', serif;
    font-size: 1.8rem;
    font-weight: 600;
    margin-bottom: 32px;
    color: var(--text);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .icon {
    font-size: 1.5rem;
  }

  h3 {
    font-family: 'Noto Serif SC', serif;
    font-size: 1.3rem;
    font-weight: 600;
    margin: 32px 0 16px;
    color: var(--text);
  }

  .insight-card {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 48px;
    border-radius: 16px;
    margin: 40px 0;
    box-shadow: var(--shadow);
    position: relative;
    overflow: hidden;
  }

  .insight-card::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    animation: pulse 8s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); opacity: 0.5; }
    50% { transform: scale(1.1); opacity: 0.8; }
  }

  .insight-quote {
    font-family: 'Noto Serif SC', serif;
    font-size: 1.8rem;
    font-weight: 600;
    line-height: 1.4;
    margin-bottom: 24px;
    position: relative;
    z-index: 1;
  }

  .insight-explain {
    font-size: 1rem;
    line-height: 1.8;
    opacity: 0.95;
    position: relative;
    z-index: 1;
  }

  .perspective-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 32px;
    margin: 24px 0;
    box-shadow: var(--shadow);
    transition: all 0.3s ease;
  }

  .perspective-card:hover {
    box-shadow: var(--shadow-hover);
    transform: translateY(-2px);
  }

  .perspective-title {
    font-size: 1.2rem;
    font-weight: 600;
    margin-bottom: 16px;
    color: var(--accent);
  }

  .perspective-item {
    margin: 12px 0;
    padding-left: 20px;
    position: relative;
  }

  .perspective-item::before {
    content: '•';
    position: absolute;
    left: 0;
    color: var(--accent);
    font-weight: bold;
  }

  .story-card {
    background: var(--surface);
    border-left: 4px solid var(--accent);
    padding: 28px 32px;
    margin: 24px 0;
    border-radius: 0 12px 12px 0;
    box-shadow: var(--shadow);
  }

  .story-title {
    font-family: 'Noto Serif SC', serif;
    font-size: 1.2rem;
    font-weight: 600;
    margin-bottom: 12px;
    color: var(--text);
  }

  .story-section {
    margin: 16px 0;
  }

  .story-label {
    font-weight: 600;
    color: var(--accent);
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 8px;
  }

  .direction-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    margin: 32px 0;
  }

  .direction-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 28px;
    box-shadow: var(--shadow);
    transition: all 0.3s ease;
  }

  .direction-card:hover {
    border-color: var(--accent);
    box-shadow: var(--shadow-hover);
  }

  .direction-name {
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 16px;
    color: var(--text);
  }

  .direction-item {
    margin: 10px 0;
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  .direction-label {
    font-weight: 600;
    color: var(--text);
    display: inline-block;
    min-width: 80px;
  }

  .connection-box {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: white;
    padding: 36px;
    border-radius: 12px;
    margin: 24px 0;
    box-shadow: var(--shadow);
  }

  .connection-item {
    margin: 16px 0;
    padding: 16px;
    background: rgba(255,255,255,0.15);
    border-radius: 8px;
    backdrop-filter: blur(10px);
  }

  .connection-label {
    font-weight: 600;
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 8px;
    opacity: 0.9;
  }

  .question-list {
    counter-reset: question;
  }

  .question-item {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 28px 32px;
    margin: 20px 0;
    box-shadow: var(--shadow);
    position: relative;
    counter-increment: question;
  }

  .question-item::before {
    content: counter(question);
    position: absolute;
    top: -12px;
    left: -12px;
    width: 36px;
    height: 36px;
    background: var(--accent);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 1.1rem;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
  }

  .question-text {
    font-size: 1.05rem;
    line-height: 1.7;
    color: var(--text);
  }

  footer {
    text-align: center;
    padding: 40px 0;
    margin-top: 80px;
    border-top: 1px solid var(--border);
    color: var(--text-muted);
    font-size: 0.9rem;
  }

  .footer-icon {
    font-size: 1.5rem;
    margin-bottom: 12px;
    opacity: 0.6;
  }

  p {
    margin: 16px 0;
  }

  strong {
    font-weight: 600;
    color: var(--text);
  }

  blockquote {
    border-left: 3px solid var(--accent);
    padding-left: 20px;
    margin: 20px 0;
    color: var(--text-muted);
    font-style: italic;
  }

  @media print {
    body {
      background: white;
    }
    .container {
      max-width: 100%;
      padding: 40px;
    }
    section {
      page-break-inside: avoid;
    }
  }
</style>
</head>
<body>
<div class="container">

  <header>
    <div class="logo">🌱</div>
    <h1>{{REPORT_TITLE}}</h1>
    <div class="subtitle">{{SUBTITLE}}</div>
    <div class="meta">{{DATE}}</div>
  </header>

  <section>
    <h2><span class="icon">✨</span> 核心洞察</h2>

    <div class="insight-card">
      <div class="insight-quote">
        {{INSIGHT_QUOTE}}
      </div>
      <div class="insight-explain">
        {{INSIGHT_EXPLAIN}}
      </div>
    </div>
  </section>

  <section>
    <h2><span class="icon">🔬</span> 学科视角分析</h2>

    {{PERSPECTIVES}}
  </section>

  <section>
    <h2><span class="icon">📚</span> 相关故事</h2>

    {{STORIES}}
  </section>

  <section>
    <h2><span class="icon">✍️</span> 创作方向</h2>

    <div class="direction-grid">
      {{DIRECTIONS}}
    </div>
  </section>

  <section>
    <h2><span class="icon">🌐</span> 跨学科连接</h2>

    <div class="connection-box">
      {{CONNECTIONS}}
    </div>
  </section>

  <section>
    <h2><span class="icon">💡</span> 深度思考</h2>

    <div class="question-list">
      {{QUESTIONS}}
    </div>
  </section>

  <footer>
    <div class="footer-icon">🌱</div>
    <p>本报告由发芽报告自动生成</p>
    <p>让每个话题，都生根发芽 💡</p>
  </footer>

</div>
</body>
</html>
`;
