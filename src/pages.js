// HTML 页面 —— 状态页（概念版 + 豪华 VIP 双板块）+ 扫码登录页（两个客户端）
//
// 两类账号完全独立：
//   concept → KV userinfo / state      → 概念版 APP 扫码
//   std     → KV userinfo_std / state_std → 酷狗音乐 APP 扫码

const STATUS_COLORS = {
  成功: '#3fb950',
  已领取: '#3fb950',
  已领取过: '#58a6ff',
  部分失败: '#d29922',
  未达标: '#d29922',
  跳过: '#d29922',
  无资格: '#d29922',
};

function statusColor(status) {
  return STATUS_COLORS[status] || '#f85149';
}

/* ─────────────── 状态页 ─────────────── */

export function statusPage({
  conceptState,
  stdState,
  conceptAccounts,
  stdAccounts,
  stdFallback = false,
  coinRows = [],
  coinState = null,
}) {
  const conceptRows = (conceptState?.results || [])
    .map(
      (r) => `<tr>
        <td>${escapeHtml(r.nickname)}</td>
        <td style="color:${statusColor(r.status)}">${escapeHtml(r.status)}</td>
        <td>${escapeHtml(r.listen)}</td>
        <td>${escapeHtml(r.vipClaim)}</td>
        <td>${escapeHtml(r.vipExpiry)}</td>
      </tr>`
    )
    .join('');

  const stdRows = (stdState?.results || [])
    .map(
      (r) => `<tr>
        <td>${escapeHtml(r.nickname)}</td>
        <td style="color:${statusColor(r.status)}">${escapeHtml(r.status)}</td>
        <td>${escapeHtml(`${r.done ?? 0}/${r.max ?? 5}`)}</td>
        <td>${r.coins ? `+${escapeHtml(r.coins)}` : '—'}</td>
        <td>${escapeHtml(r.orderNo || '—')}</td>
        <td>${escapeHtml(r.error || '—')}</td>
      </tr>`
    )
    .join('');

  const conceptEmpty = conceptAccounts.length === 0;
  const stdEmpty = stdAccounts.length === 0;
  // 回退时这两个表格是同一批概念版账号，删除要落到 concept 池
  const stdKind = stdFallback ? 'concept' : 'std';

  const conceptAccountRows = conceptAccounts
    .map(
      (a) => `<tr data-id="${escapeHtml(a.id)}">
        <td>${escapeHtml(a.nickname)}</td>
        <td>${escapeHtml(a.vipExpiry || '—')}</td>
        <td>${escapeHtml(a.lastStatus || '—')}</td>
        <td>${a.addedAt ? escapeHtml(formatTime(a.addedAt)) : '—'}</td>
        <td style="text-align:right">
          <button class="danger" data-del="${escapeHtml(a.id)}" data-kind="concept" data-name="${escapeHtml(a.nickname)}">删除</button>
        </td>
      </tr>`
    )
    .join('');

  const stdAccountRows = stdAccounts
    .map(
      (a) => `<tr data-id="${escapeHtml(a.id)}">
        <td>${escapeHtml(a.nickname)}</td>
        <td>${escapeHtml(a.svipProgress || '—')}</td>
        <td>${escapeHtml(a.lastStatus || '—')}</td>
        <td>${escapeHtml(a.svipOrder || '—')}</td>
        <td>${a.addedAt ? escapeHtml(formatTime(a.addedAt)) : '—'}</td>
        <td style="text-align:right">
          <button class="danger" data-del="${escapeHtml(a.id)}" data-kind="${stdKind}" data-name="${escapeHtml(a.nickname)}">删除</button>
        </td>
      </tr>`
    )
    .join('');

  const coinRowsHtml = (coinRows || [])
    .map(
      (r) => `<tr>
        <td>${escapeHtml(r.nickname)}</td>
        <td style="color:#3fb950">${r.coins ? `+${escapeHtml(r.coins)}` : '—'}</td>
        <td>${r.balance == null ? '—' : escapeHtml(r.balance)}</td>
        <td>${escapeHtml(`${r.days || 0}/2 天`)}</td>
        <td>${escapeHtml(`宝箱 ${r.chest || 0} · 餐补 ${r.meals || 0}`)}</td>
        <td>${escapeHtml(r.order || '—')}</td>
      </tr>`
    )
    .join('');

  const coinTotal = (coinRows || []).reduce((sum, r) => sum + (r.coins || 0), 0);
  const coinBalance = (coinRows || []).reduce((sum, r) => sum + (r.balance || 0), 0);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>酷狗自动领取 · 概念 VIP + 豪华 VIP</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0d1117;color:#e6edf3;min-height:100vh;padding:20px}
.container{max-width:900px;margin:0 auto}
h1{color:#58a6ff;font-size:22px;margin-bottom:6px}
.sub{color:#8b949e;font-size:13px;margin-bottom:20px}
.card{background:#161b22;border:1px solid #30363d;border-radius:12px;padding:20px;margin-bottom:16px}
.card h2{font-size:15px;color:#e6edf3;margin-bottom:12px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tag{font-size:11px;font-weight:600;padding:2px 8px;border-radius:20px;background:#1f6feb22;color:#58a6ff;border:1px solid #1f6feb66}
.tag.std{background:#db6d2822;color:#f0883e;border-color:#db6d2866}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{padding:8px 10px;text-align:left;border-bottom:1px solid #21262d}
th{color:#8b949e;font-weight:600;white-space:nowrap}
.meta{display:flex;gap:24px;flex-wrap:wrap;color:#8b949e;font-size:13px;margin-bottom:12px}
.meta b{color:#e6edf3}
button{background:#238636;color:#fff;border:none;border-radius:8px;padding:9px 18px;font-size:14px;cursor:pointer;font-weight:600}
button:hover{background:#2ea043}
button:disabled{background:#21262d;color:#484f58;cursor:not-allowed}
button.secondary{background:#21262d;color:#c9d1d9}
button.secondary:hover{background:#30363d}
button.std{background:#bd561d}
button.std:hover{background:#db6d28}
button.danger{background:#21262d;color:#f85149;border:1px solid #f8514933;padding:5px 14px;font-size:13px}
button.danger:hover{background:#f85149;color:#fff;border-color:#f85149}
button.danger:disabled{background:#21262d;color:#484f58;border-color:#30363d;cursor:not-allowed}
tr.removing{opacity:.4}
.notice{background:#1f6feb22;border:1px solid #1f6feb66;border-radius:8px;padding:12px 14px;font-size:13px;color:#a5d6ff;margin-bottom:16px}
.warn{background:#d2992222;border-color:#d2992266;color:#e3b341}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.hint{color:#484f58;font-size:12px;margin-top:10px}
#log{background:#010409;border:1px solid #30363d;border-radius:8px;padding:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;height:260px;overflow-y:auto;white-space:pre-wrap;color:#c9d1d9;display:none;margin-top:12px}
.footer{color:#484f58;font-size:12px;text-align:center;margin-top:24px}
</style>
</head>
<body>
<div class="container">
  <h1>🎵 酷狗自动领取</h1>
  <p class="sub">北京时间 01:10 领概念 VIP · 01:20 领豪华 VIP + 金币任务 · 02:40 批量刷币 · 每日兑 2 天豪华 VIP</p>

  ${
    conceptEmpty && stdEmpty
      ? `<div class="notice warn">尚未配置任何账号，请先<a href="/login" style="color:#58a6ff">扫码登录</a>（概念版 APP / 酷狗音乐 APP 各扫各的）。</div>`
      : ''
  }

  <!-- ── 概念版 ── -->
  <div class="card">
    <h2>最近一次签到 <span class="tag">概念版</span>
      <span style="color:#8b949e;font-weight:400;font-size:13px">每天 01:10</span>
    </h2>
    ${
      conceptState
        ? `<div class="meta">
             <span>日期: <b>${escapeHtml(conceptState.date)}</b></span>
             <span>成功: <b style="color:#3fb950">${conceptState.summary?.success ?? 0}</b></span>
             <span>失败: <b style="color:#f85149">${conceptState.summary?.fail ?? 0}</b></span>
             <span>账号数: <b>${conceptState.summary?.total ?? 0}</b></span>
           </div>
           <table>
             <tr><th>账号</th><th>状态</th><th>听歌领取</th><th>广告领取</th><th>VIP到期</th></tr>
             ${conceptRows}
           </table>`
        : `<p style="color:#8b949e;font-size:13px">暂无记录，等待首次定时执行或手动触发。</p>`
    }
  </div>

  <div class="card">
    <h2>概念版账号 <span style="color:#8b949e;font-weight:400;font-size:13px">共 ${conceptAccounts.length} 个</span></h2>
    ${
      conceptEmpty
        ? `<p style="color:#8b949e;font-size:13px">暂无账号，<a href="/login" style="color:#58a6ff">用概念版 APP 扫码</a>添加。</p>`
        : `<table>
             <tr><th>昵称</th><th>VIP到期</th><th>上次状态</th><th>添加时间</th><th style="text-align:right">操作</th></tr>
             ${conceptAccountRows}
           </table>
           <p class="hint">仅用于概念版签到（听歌 1 天 + 广告 8 次）。</p>`
    }
  </div>

  <!-- ── 豪华 VIP ── -->
  <div class="card">
    <h2>最近一次领取 <span class="tag std">豪华 VIP</span>
      <span style="color:#8b949e;font-weight:400;font-size:13px">每天 01:20 · 5 档任务换 1 天</span>
    </h2>
    ${
      stdState
        ? `<div class="meta">
             <span>日期: <b>${escapeHtml(stdState.date)}</b></span>
             <span>已领取: <b style="color:#3fb950">${stdState.summary?.claimed ?? 0}</b></span>
             <span>已领过: <b style="color:#58a6ff">${(stdState.summary?.success ?? 0) - (stdState.summary?.claimed ?? 0)}</b></span>
             <span>失败: <b style="color:#f85149">${stdState.summary?.fail ?? 0}</b></span>
             <span>账号数: <b>${stdState.summary?.total ?? 0}</b></span>
           </div>
           <table>
             <tr><th>账号</th><th>状态</th><th>今日进度</th><th>本次金币</th><th>订单号</th><th>说明</th></tr>
             ${stdRows}
           </table>
           ${stdState.source === 'concept' ? `<p class="hint">本次使用概念版账号池执行（未添加酷狗音乐专用账号时的自动回退）。</p>` : ''}`
        : `<p style="color:#8b949e;font-size:13px">暂无记录，等待首次定时执行或手动领取。</p>`
    }
  </div>

  <div class="card">
    <h2>酷狗音乐账号 <span style="color:#8b949e;font-weight:400;font-size:13px">共 ${stdAccounts.length} 个${stdFallback ? '（回退概念版账号池）' : ''}</span></h2>
    ${
      stdEmpty
        ? `<p style="color:#8b949e;font-size:13px">暂无专用账号，<a href="/login" style="color:#58a6ff">用酷狗音乐 APP 扫码</a>添加；不添加时会自动复用上面概念版账号池。</p>`
        : `<table>
             <tr><th>昵称</th><th>今日进度</th><th>上次状态</th><th>订单号</th><th>添加时间</th><th style="text-align:right">操作</th></tr>
             ${stdAccountRows}
           </table>
           <p class="hint">${
             stdFallback
               ? '当前未添加酷狗音乐专用账号，下面这批即上面的概念版账号（同一酷狗账号也能领豪华 VIP）。用酷狗音乐 APP 扫码后会自动切到独立账号池。'
               : '仅用于豪华 VIP（每日 5 档任务攒 5000 币兑换）。'
           }</p>`
    }
  </div>

  <!-- ── 金币任务 ── -->
  <div class="card">
    <h2>金币任务 <span class="tag std">刷币</span>
      <span style="color:#8b949e;font-weight:400;font-size:13px">02:40 批量刷 · 每 10 分钟宝箱/餐补 · 每日兑 2 天豪华 VIP</span>
    </h2>
    ${
      (coinRows || []).length === 0
        ? `<p style="color:#8b949e;font-size:13px">暂无账号，添加酷狗音乐账号后自动开始刷币。</p>`
        : `<div class="meta">
             <span>日期: <b>${escapeHtml(coinState?.date || '—')}</b></span>
             <span>今日收益: <b style="color:#3fb950">+${coinTotal}</b></span>
             <span>账户余额: <b>${coinBalance}</b></span>
             <span>≈ <b>${(coinBalance / 10000).toFixed(2)}</b> 元</span>
           </div>
           <table>
             <tr><th>账号</th><th>今日收益</th><th>余额</th><th>今日兑换</th><th>宝箱 / 餐补</th><th>最近订单</th></tr>
             ${coinRowsHtml}
           </table>
           <p class="hint">自动刷：看视频 9 · 应用推广 45 · 新人 1109 · 抽奖 1107 · 宝箱 1105 · 餐补 1108 · 签到 · 浏览类；遇到任务上限自动停手。每日先兑 3518（5000 币），再兑 3422 / 3408（各 10000 币），够 2 天即止。</p>`
    }
  </div>

  <div class="card">
    <h2>操作</h2>
    <div class="row">
      <button data-run="concept" ${conceptEmpty ? 'disabled' : ''}>立即签到（概念版）</button>
      <button class="std" data-run="std" ${stdEmpty && conceptEmpty ? 'disabled' : ''}>立即领取（豪华 VIP + 金币）</button>
      <a href="/login"><button class="secondary">扫码登录 / 添加账号</button></a>
      <button class="secondary" id="refreshBtn">刷新状态</button>
    </div>
    <div id="log"></div>
  </div>

  <p class="footer">kgcheckin-cloudflare · 仅供个人学习使用</p>
</div>
<script>
var logEl = document.getElementById('log');
function appendLog(text) {
  logEl.style.display = 'block';
  logEl.textContent += text + '\\n';
  logEl.scrollTop = logEl.scrollHeight;
}
document.getElementById('refreshBtn').onclick = function () { location.reload(); };

document.querySelectorAll('[data-del]').forEach(function (btn) {
  btn.onclick = async function () {
    var id = this.dataset.del;
    var kind = this.dataset.kind || 'concept';
    var name = this.dataset.name || '该账号';
    if (!confirm('确认删除账号「' + name + '」？\\n删除后 token 立即从存储移除，需重新扫码登录。')) return;
    this.disabled = true;
    this.textContent = '删除中...';
    try {
      var resp = await fetch('/api/accounts?type=' + kind, {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: id })
      });
      var data = await resp.json();
      if (!data.ok) throw new Error(data.error || '删除失败');
      location.reload();
    } catch (e) {
      this.disabled = false;
      this.textContent = '删除';
      alert('删除失败: ' + e.message);
    }
  };
});

document.querySelectorAll('[data-run]').forEach(function (btn) {
  btn.onclick = async function () {
    var type = this.dataset.run;
    var others = document.querySelectorAll('[data-run]');
    others.forEach(function (b) { b.disabled = true; });
    logEl.style.display = 'block';
    logEl.textContent = '';
    appendLog(type === 'std'
      ? '触发豪华 VIP 领取（每档 4-8 秒，约 1-3 分钟）...'
      : '触发概念版签到（多账号约需 1-4 分钟）...');
    try {
      var resp = await fetch('/api/checkin?type=' + type, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}'
      });
      if (!resp.ok) {
        var errData = await resp.json().catch(function () { return {}; });
        throw new Error(errData.error || ('HTTP ' + resp.status));
      }
      var reader = resp.body.getReader();
      var decoder = new TextDecoder();
      while (true) {
        var chunk = await reader.read();
        if (chunk.done) break;
        appendLog(decoder.decode(chunk.value, { stream: true }));
      }
      appendLog('--- 完成，3 秒后刷新状态 ---');
      setTimeout(function () { location.reload(); }, 3000);
    } catch (e) {
      appendLog('请求失败: ' + e.message);
      others.forEach(function (b) { b.disabled = false; });
    }
  };
});
</script>
</body>
</html>`;
}

/* ─────────────── 扫码登录页 ─────────────── */

export function loginPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>扫码登录 - 酷狗自动领取</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0d1117;color:#e6edf3;min-height:100vh;padding:20px;display:flex;justify-content:center}
.wrap{max-width:880px;width:100%;margin-top:24px}
.head{text-align:center;margin-bottom:20px}
h1{color:#58a6ff;font-size:20px;margin-bottom:8px}
.head p{color:#8b949e;font-size:13px}
.cards{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}
.card{background:#161b22;border:1px solid #30363d;border-radius:12px;padding:22px;flex:1 1 340px;max-width:400px;text-align:center}
.card.std{border-color:#db6d2855}
.card h2{font-size:15px;margin-bottom:4px}
.card .desc{color:#8b949e;font-size:12px;margin-bottom:14px;line-height:1.6}
.tag{font-size:11px;font-weight:600;padding:2px 8px;border-radius:20px;background:#1f6feb22;color:#58a6ff;border:1px solid #1f6feb66;margin-right:6px}
.tag.std{background:#db6d2822;color:#f0883e;border-color:#db6d2866}
.qrbox{background:#fff;border-radius:12px;padding:14px;display:inline-flex;align-items:center;justify-content:center;min-height:212px;min-width:212px}
.qrbox svg{width:184px;height:184px;display:block}
.qrbox .placeholder{color:#555;font-size:13px}
.status{margin-top:12px;font-size:13px;font-weight:600;min-height:20px}
.ok{color:#3fb950}.err{color:#f85149}.muted{color:#8b949e}
button{background:#238636;color:#fff;border:none;border-radius:8px;padding:9px 18px;font-size:13px;cursor:pointer;font-weight:600;margin-top:12px}
button:hover{background:#2ea043}
button.std{background:#bd561d}
button.std:hover{background:#db6d28}
a{color:#58a6ff;font-size:13px}
.foot{text-align:center;margin-top:20px}
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <h1>📱 扫码登录</h1>
    <p>两个客户端分别扫码，落到两套独立账号池 · 二维码有效期约 2 分钟</p>
  </div>

  <div class="cards">
    <div class="card">
      <h2><span class="tag">概念版</span>概念 VIP 签到</h2>
      <p class="desc">请用「酷狗概念版 APP」扫描<br/>每天领 1 天概念 VIP（听歌 + 广告任务）</p>
      <div class="qrbox" id="qrbox-concept"><span class="placeholder">正在生成二维码...</span></div>
      <div class="status muted" id="status-concept"></div>
      <div><button id="gen-concept">重新生成</button></div>
    </div>

    <div class="card std">
      <h2><span class="tag std">豪华 VIP</span>酷狗音乐超级 VIP</h2>
      <p class="desc">请用「酷狗音乐 APP」扫描<br/>每天做 5 档任务攒 5000 币换 1 天豪华 VIP</p>
      <div class="qrbox" id="qrbox-std"><span class="placeholder">正在生成二维码...</span></div>
      <div class="status muted" id="status-std"></div>
      <div><button class="std" id="gen-std">重新生成</button></div>
    </div>
  </div>

  <p class="foot"><a href="/">← 返回状态页</a></p>
</div>
<script>
function initCard(type, appName) {
  var box = document.getElementById('qrbox-' + type);
  var statusEl = document.getElementById('status-' + type);
  var genBtn = document.getElementById('gen-' + type);
  var currentKey = '';
  var polling = null;
  var elapsed = 0;

  function setStatus(text, cls) {
    statusEl.textContent = text;
    statusEl.className = 'status ' + (cls || 'muted');
  }

  function stopPolling() {
    if (polling) { clearInterval(polling); polling = null; }
  }

  async function gen() {
    stopPolling();
    currentKey = '';
    elapsed = 0;
    genBtn.disabled = true;
    box.innerHTML = '<span class="placeholder">生成中...</span>';
    setStatus('正在向酷狗申请二维码...', 'muted');
    try {
      var resp = await fetch('/api/qr?type=' + type, { method: 'POST' });
      var data = await resp.json();
      if (!data.ok) throw new Error(data.error || '生成失败');
      currentKey = data.key;
      box.innerHTML = data.svg;
      setStatus('请用「' + appName + '」扫码', 'muted');
      genBtn.disabled = false;
      poll();
    } catch (e) {
      box.innerHTML = '<span class="placeholder">生成失败</span>';
      setStatus('二维码生成失败: ' + e.message, 'err');
      genBtn.disabled = false;
    }
  }

  function poll() {
    stopPolling();
    polling = setInterval(async function () {
      if (!currentKey) return;
      elapsed += 2;
      if (elapsed > 115) {
        stopPolling();
        setStatus('❌ 二维码已过期，请点击重新生成', 'err');
        return;
      }
      try {
        var resp = await fetch('/api/qr/status?type=' + type + '&key=' + encodeURIComponent(currentKey));
        var data = await resp.json();
        if (data.status === 4) {
          stopPolling();
          setStatus('✅ 登录成功！账号已保存，3 秒后返回...', 'ok');
          setTimeout(function () { location.href = '/'; }, 3000);
        } else if (data.status === 0) {
          stopPolling();
          setStatus('❌ 二维码已过期，请点击重新生成', 'err');
        } else if (data.status === 2) {
          setStatus('已扫码，请在手机上点击确认...', 'muted');
        } else if (data.status === -1) {
          stopPolling();
          setStatus('❌ ' + (data.error || '查询失败，请重新生成'), 'err');
        } else {
          setStatus('等待扫码... (' + elapsed + 's)', 'muted');
        }
      } catch (e) {
        setStatus('轮询失败，重试中...', 'err');
      }
    }, 2000);
  }

  genBtn.onclick = gen;
  gen();
}

initCard('concept', '酷狗概念版 APP');
initCard('std', '酷狗音乐 APP');
</script>
</body>
</html>`;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(ts) {
  try {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '—';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  } catch {
    return '—';
  }
}
