// huyatv.us.ci — 虎牙直播房间号解析
// 用法: /?id=房间号            -> 302 跳转到实时直播流 (FLV)
//       /?id=房间号&type=hls   -> HLS (m3u8)
//       /?id=房间号&cdn=tx     -> 指定线路 al / tx / hs (默认 hs 优先)
//       /api?id=房间号         -> JSON 房间信息
// 每次请求都实时向虎牙查询并生成新地址，禁用缓存。

const CDN_ORDER = ["HS", "TX", "AL"]; // HS 线路 antiCode 可复用、重连更稳，优先

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/health") {
      return text("ok", 200);
    }

    // /123456 形式也认作房间号
    let id = url.searchParams.get("id") || "";
    if (!id && /^\/\d+$/.test(path)) id = path.slice(1);

    if (!id) {
      if (path === "/" || path === "/index.html") return homepage(url);
      return text("Not Found", 404);
    }
    if (!/^\d{1,12}$/.test(id)) {
      return text("房间号格式不对，应为纯数字，例如 ?id=30287258", 400);
    }

    const type = (url.searchParams.get("type") || "flv").toLowerCase() === "hls" ? "hls" : "flv";
    const cdnWanted = (url.searchParams.get("cdn") || "").toUpperCase();
    const ratio = url.searchParams.get("ratio") || "";

    let room;
    try {
      room = await fetchRoom(id);
    } catch (e) {
      return text("查询虎牙接口失败，请稍后再试", 502);
    }
    if (!room) return text("房间不存在或接口无数据", 404);

    if (path === "/api") {
      return json({
        id,
        live: room.live,
        nick: room.nick,
        title: room.title,
        viewers: room.viewers,
        lines: room.lines.map((l) => l.sCdnType),
        play: `${url.origin}/?id=${id}`,
      });
    }

    if (!room.live || room.lines.length === 0) {
      return text(`主播「${room.nick || id}」当前未开播`, 404);
    }

    const line = pickLine(room.lines, cdnWanted);
    const streamUrl = buildStreamUrl(line, type, ratio);
    if (!streamUrl) return text("未找到可用直播线路", 502);

    return new Response(null, {
      status: 302,
      headers: {
        Location: streamUrl,
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Access-Control-Allow-Origin": "*",
      },
    });
  },
};

async function fetchRoom(id) {
  const api =
    "https://mp.huya.com/cache.php?m=Live&do=profileRoom&roomid=" +
    encodeURIComponent(id) +
    "&showSecret=1";
  const resp = await fetch(api, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Referer: "https://www.huya.com/" + id,
    },
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!resp.ok) throw new Error("upstream " + resp.status);
  const body = await resp.json();
  const data = body && body.data;
  if (!data) return null;
  const lines =
    (data.stream && Array.isArray(data.stream.baseSteamInfoList)
      ? data.stream.baseSteamInfoList
      : []) || [];
  return {
    live: data.liveStatus === "ON" || data.realLiveStatus === "ON",
    nick: (data.profileInfo && data.profileInfo.nick) || (data.liveData && data.liveData.nick) || "",
    title: (data.liveData && data.liveData.roomName) || "",
    viewers: (data.liveData && data.liveData.userCount) || 0,
    lines: lines.filter((l) => l && l.sStreamName),
  };
}

function pickLine(lines, wanted) {
  if (wanted) {
    const hit = lines.find((l) => (l.sCdnType || "").toUpperCase() === wanted);
    if (hit) return hit;
  }
  for (const cdn of CDN_ORDER) {
    const hit = lines.find((l) => (l.sCdnType || "").toUpperCase() === cdn);
    if (hit) return hit;
  }
  return lines[0];
}

function buildStreamUrl(line, type, ratio) {
  const isHls = type === "hls";
  const base = isHls ? line.sHlsUrl : line.sFlvUrl;
  const suffix = isHls ? line.sHlsUrlSuffix || "m3u8" : line.sFlvUrlSuffix || "flv";
  const anti = (isHls ? line.sHlsAntiCode : line.sFlvAntiCode) || "";
  if (!base || !line.sStreamName || !anti) return "";
  let u =
    base.replace(/^http:\/\//i, "https://").replace(/\/$/, "") +
    "/" +
    line.sStreamName +
    "." +
    suffix +
    "?" +
    anti.replace(/&amp;/g, "&");
  if (ratio && /^\d+$/.test(ratio)) u += "&ratio=" + ratio;
  return u;
}

function text(body, status) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function json(obj) {
  return new Response(JSON.stringify(obj, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function homepage(url) {
  const origin = url.origin;
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>虎牙直播解析 · huyatv</title>
<meta name="description" content="输入虎牙直播房间号，生成可在电视播放器里直接播放的直播链接，每次播放实时生成新地址。">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
    background: radial-gradient(1100px 550px at 85% -10%, rgba(255,106,0,.28), transparent 60%),
                radial-gradient(800px 500px at -10% 110%, rgba(255,60,0,.16), transparent 55%),
                #0d0f14;
    color: #f2f3f5; min-height: 100vh; padding: 48px 18px 36px;
  }
  .wrap { max-width: 760px; margin: 0 auto; }
  .badge {
    display: inline-block; font-size: 13px; color: #ffb37a;
    border: 1px solid rgba(255,106,0,.45); background: rgba(255,106,0,.10);
    padding: 5px 12px; border-radius: 999px; margin-bottom: 18px;
  }
  h1 { font-size: clamp(32px, 6vw, 48px); line-height: 1.15; letter-spacing: .5px; }
  h1 .accent { color: #ff6a00; }
  .sub { color: #a7adb8; font-size: 16px; line-height: 1.7; margin: 14px 0 30px; }
  .card {
    background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.09);
    border-radius: 20px; padding: 26px; backdrop-filter: blur(8px);
    box-shadow: 0 24px 60px rgba(0,0,0,.45);
  }
  label { display: block; font-size: 14px; color: #c9ced8; margin-bottom: 10px; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; }
  input {
    flex: 1 1 220px; font-size: 18px; padding: 14px 16px; border-radius: 12px;
    border: 1px solid rgba(255,255,255,.16); background: rgba(0,0,0,.35); color: #fff;
    outline: none;
  }
  input:focus { border-color: #ff6a00; box-shadow: 0 0 0 3px rgba(255,106,0,.22); }
  button {
    font-size: 16px; font-weight: 600; padding: 14px 22px; border: 0; border-radius: 12px;
    background: linear-gradient(135deg, #ff7a1a, #ff4d00); color: #fff; cursor: pointer;
  }
  button:hover { filter: brightness(1.08); }
  button.ghost { background: rgba(255,255,255,.08); color: #f2f3f5; }
  .result { display: none; margin-top: 18px; }
  .result.show { display: block; }
  .linkbox {
    word-break: break-all; background: rgba(0,0,0,.4); border: 1px dashed rgba(255,106,0,.5);
    border-radius: 12px; padding: 14px 16px; font-size: 15px; color: #ffd9bd; margin-bottom: 12px;
  }
  .hint { font-size: 13px; color: #8b929f; margin-top: 12px; line-height: 1.7; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-top: 22px; }
  .tile {
    background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08);
    border-radius: 16px; padding: 20px;
  }
  .tile h3 { font-size: 16px; margin-bottom: 8px; }
  .tile p { font-size: 14px; color: #a7adb8; line-height: 1.75; }
  .tile .num { color: #ff6a00; font-weight: 700; margin-right: 6px; }
  code { background: rgba(255,255,255,.09); padding: 1px 6px; border-radius: 6px; font-size: 13px; }
  footer { text-align: center; color: #6b7280; font-size: 13px; margin-top: 34px; line-height: 1.8; }
</style>
</head>
<body>
<div class="wrap">
  <span class="badge">实时解析 · 禁用缓存 · 多线路自动选择</span>
  <h1>虎牙直播<span class="accent">解析</span></h1>
  <p class="sub">输入虎牙直播房间号，生成一条固定链接，填进电视或手机播放器就能看。每次播放都会实时生成最新直播地址，链接不会过期。</p>

  <div class="card">
    <label for="room">虎牙房间号</label>
    <div class="row">
      <input id="room" inputmode="numeric" placeholder="例如 30287258" autocomplete="off">
      <button id="gen" type="button">生成播放链接</button>
    </div>
    <div class="result" id="result">
      <div class="linkbox" id="link"></div>
      <div class="row">
        <button id="copy" type="button">复制链接</button>
        <button id="open" type="button" class="ghost">直接打开测试</button>
      </div>
    </div>
    <p class="hint">房间号就是虎牙直播间地址里的数字，例如 huya.com/<b>30287258</b>。也可以直接用 <code>${origin}/?id=房间号</code>，加 <code>&amp;type=hls</code> 可切换 HLS 格式。</p>
  </div>

  <div class="grid">
    <div class="tile"><h3><span class="num">1</span>找房间号</h3><p>打开虎牙直播，进入直播间，复制地址栏里的数字 ID。</p></div>
    <div class="tile"><h3><span class="num">2</span>生成链接</h3><p>把房间号填到上面，生成专属播放链接并复制。</p></div>
    <div class="tile"><h3><span class="num">3</span>填进播放器</h3><p>把链接加到 APTV、酷9、云影空蒙等播放器的自定义频道里，点开即播。</p></div>
  </div>

  <footer>本站仅提供房间号解析跳转，直播内容归虎牙及主播所有。<br>主播未开播时链接会提示未开播，开播后自动恢复。</footer>
</div>
<script>
  var room = document.getElementById('room');
  var result = document.getElementById('result');
  var link = document.getElementById('link');
  function build() {
    var id = room.value.trim();
    if (!/^\\d{1,12}$/.test(id)) { alert('请输入纯数字房间号'); room.focus(); return ''; }
    var u = location.origin + '/?id=' + id;
    link.textContent = u;
    result.classList.add('show');
    return u;
  }
  document.getElementById('gen').onclick = build;
  room.addEventListener('keydown', function (e) { if (e.key === 'Enter') build(); });
  document.getElementById('copy').onclick = function () {
    var u = build(); if (!u) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(u).then(function () { alert('已复制'); });
    } else {
      var t = document.createElement('textarea');
      t.value = u; document.body.appendChild(t); t.select();
      document.execCommand('copy'); t.remove(); alert('已复制');
    }
  };
  document.getElementById('open').onclick = function () {
    var u = build(); if (u) window.open(u, '_blank');
  };
</script>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
