// huyatv.us.ci — 虎牙直播房间号解析
// 用法: /?id=房间号            -> 302 跳转到实时直播流 (FLV)
//       /?id=房间号&type=hls   -> HLS (m3u8)
//       /?id=房间号&cdn=tx     -> 指定线路 al / tx / hs (默认 hs 优先)
//       /api?id=房间号         -> JSON 房间信息
// 每次请求都实时向虎牙查询并生成新地址，禁用缓存。

const CDN_ORDER = ["HS", "TX", "AL"]; // HS 线路 antiCode 可复用、重连更稳，优先

// 预置频道：虎牙影视/电视剧房间（来自用户现有订阅清单，房间号固定）
const CHANNELS = [{"id": "11602081", "name": "三国演义", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/三国演义.png"}, {"id": "26355866", "name": "与凤行", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "26355767", "name": "乌龙闯情关", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/乌龙闯情关.png"}, {"id": "30080238", "name": "亮剑", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/亮剑.png"}, {"id": "23734256", "name": "使徒行者", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11342403", "name": "倚天屠龙记", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/倚天屠龙记苏有朋.png"}, {"id": "23734246", "name": "倚天屠龙记", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465856", "name": "刑事侦缉档案", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465852", "name": "创世纪", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "26355763", "name": "唐诡之西行", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11342430", "name": "士兵突击", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/士兵突击.png"}, {"id": "29465850", "name": "大唐双龙传", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23865161", "name": "大时代", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23903130", "name": "大秦赋", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "20985816", "name": "天龙八部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/天龙八部.png"}, {"id": "29465868", "name": "如懿传", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "29465853", "name": "妙手仁心", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "30080146", "name": "寻秦记", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465849", "name": "封神榜", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23824164", "name": "射雕英雄传", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11352958", "name": "少年包青天第一部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/少年包青天1.png"}, {"id": "11342425", "name": "少年包青天第二部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/少年包青天2.png"}, {"id": "11352960", "name": "庆余年", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/庆余年.png"}, {"id": "11342418", "name": "康熙微服私访记", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11352940", "name": "康熙王朝", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/康熙王朝.png"}, {"id": "26355864", "name": "延禧攻略", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/延禧攻略.png"}, {"id": "29465855", "name": "扫黄先锋", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11352944", "name": "新三国", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/新三国.png"}, {"id": "11342384", "name": "新水浒传", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/新水浒.png"}, {"id": "30080233", "name": "无心法师", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23860039", "name": "柳舟计", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "26355765", "name": "梦中的那片海", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "29465854", "name": "楚汉骄雄", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23734169", "name": "永夜星河", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "23863804", "name": "法政先锋", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465851", "name": "洗冤录", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23903123", "name": "活佛济公3", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23865036", "name": "流水迢迢", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11336726", "name": "爱情公寓", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/爱情公寓.png"}, {"id": "29982636", "name": "特种兵之火凤凰", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/特种兵之火凤凰.png"}, {"id": "23865142", "name": "玫瑰的故事", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11352964", "name": "神雕侠侣", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/神雕侠侣.png"}, {"id": "26355790", "name": "笑傲江湖", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/笑傲江湖.png"}, {"id": "29465858", "name": "笑看风云", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11352975", "name": "芈月传", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "26355861", "name": "西游记", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "29465859", "name": "西游记2", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23863796", "name": "野蛮亲家", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465847", "name": "金枝欲孽", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23903183", "name": "鉴证实录", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11342396", "name": "铁齿铜牙纪晓岚", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/铁齿铜牙纪晓岚.png"}, {"id": "29465857", "name": "陀枪师姐", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465862", "name": "陈情令", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/陈情令.png"}, {"id": "29580970", "name": "雪豹", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/雪豹.png"}, {"id": "11352898", "name": "鬼吹灯之云南虫谷", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/云南虫谷.png"}, {"id": "11602075", "name": "鬼吹灯之怒晴湘西", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/怒晴湘西.png"}, {"id": "11352871", "name": "鬼吹灯之精绝古城", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/精绝古城.png"}, {"id": "29465863", "name": "鬼吹灯之龙岭迷窟", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/龙岭迷窟.png"}, {"id": "23650774", "name": "鹿鼎记", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11342424", "name": "刘德华电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352941", "name": "功夫电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "29982675", "name": "古天乐电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342412", "name": "周星驰电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342428", "name": "宇宙科幻合集", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059581", "name": "强森电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059577", "name": "怪兽电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342386", "name": "成龙电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059574", "name": "战争电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342390", "name": "李连杰电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342421", "name": "林正英电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059579", "name": "枪战电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342427", "name": "武侠电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11601968", "name": "沈腾电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "30080229", "name": "狄仁杰电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342414", "name": "玄幻电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11602058", "name": "王晶电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352935", "name": "甄子丹电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352962", "name": "罪犯电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059585", "name": "谍战电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11601986", "name": "贺岁电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342435", "name": "金庸武侠", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352876", "name": "黄渤电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11601966", "name": "七龙珠", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/七龙珠.png"}, {"id": "11342413", "name": "中华小当家", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/中华小当家.png"}, {"id": "30080236", "name": "名侦探柯南", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/名侦探柯南.png"}, {"id": "11601963", "name": "哆啦A梦", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/哆啦A梦.png"}, {"id": "23865080", "name": "喜羊羊与灰太狼", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/喜羊羊灰太狼.png"}, {"id": "11352879", "name": "猫和老鼠", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/猫和老鼠.png"}, {"id": "23749096", "name": "精灵宝可梦", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/精灵宝可梦.png"}];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/health") {
      return text("ok", 200);
    }

    const flvMatch = path.match(/^\/flv\/(\d{1,12})$/);
    if (flvMatch) return flvProxy(url, flvMatch[1]);
    const hlsMatch = path.match(/^\/hls\/(\d{1,12})\.m3u8$/);
    if (hlsMatch) return hlsProxy(url, hlsMatch[1]);
    if (path === "/seg") return segProxy(url);

    if (path === "/live.m3u" || path === "/m3u") {
      return playlist(url);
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


async function playlist(url) {
  const type = (url.searchParams.get("type") || "").toLowerCase() === "hls" ? "&type=hls" : "";
  const cdn = (url.searchParams.get("cdn") || "").toLowerCase();
  const cdnParam = ["al", "tx", "hs"].includes(cdn) ? "&cdn=" + cdn : "";
  const ratio = url.searchParams.get("ratio") || "";
  const ratioParam = /^\d+$/.test(ratio) ? "&ratio=" + ratio : "";
  const idsParam = url.searchParams.get("ids") || "";
  let list;
  if (idsParam) {
    const ids = idsParam.split(",").map((s) => s.trim()).filter((s) => /^\d{1,12}$/.test(s)).slice(0, 100);
    list = await Promise.all(ids.map(async (id) => {
      let name = "虎牙 " + id;
      try { const r = await fetchRoom(id); if (r && r.nick) name = r.nick; } catch (e) {}
      return { id, name, group: "虎牙直播", logo: "" };
    }));
  } else {
    list = CHANNELS;
  }
  const esc = (s) => String(s || "").replace(/"/g, "");
  let out = "#EXTM3U\n";
  for (const c of list) {
    out += `#EXTINF:-1 tvg-id="${c.id}" tvg-logo="${esc(c.logo)}" group-title="${esc(c.group)}",${c.name}\n`;
    if (url.searchParams.get("mode") === "proxy") {
      const seg = url.searchParams.get("seg") === "direct" ? "&seg=direct" : "";
      out += `${url.origin}/hls/${c.id}.m3u8?cdn=${cdn || "hs"}${ratioParam}${seg}\n`;
    } else if (url.searchParams.get("mode") === "flvproxy") {
      out += `${url.origin}/flv/${c.id}?cdn=${cdn || "hs"}${ratioParam}\n`;
    } else if (!type && !cdn && !ratio) {
      // 默认 HLS 只中转列表、分片直连：用户实测不卡（2026-12-20）
      out += `${url.origin}/hls/${c.id}.m3u8?cdn=hs&seg=direct\n`;
    } else {
      out += `${url.origin}/?id=${c.id}${type}${cdnParam}${ratioParam}\n`;
    }
  }
  return new Response(out, {
    status: 200,
    headers: {
      "Content-Type": "audio/x-mpegurl; charset=utf-8",
      "Content-Disposition": 'inline; filename="huyatv.m3u"',
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}


const UPSTREAM_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Referer: "https://www.huya.com/",
};

function b64urlEncode(s) {
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return decodeURIComponent(escape(atob(s)));
}

function rewritePlaylist(textBody, baseUrl, origin) {
  return textBody.split("\n").map((line) => {
    const t = line.trim();
    if (!t) return line;
    if (t.startsWith("#")) {
      return line.replace(/URI="([^"]+)"/g, (m, uri) => {
        const abs = new URL(uri, baseUrl).toString();
        return `URI="${origin}/seg?u=${b64urlEncode(abs)}"`;
      });
    }
    const abs = new URL(t, baseUrl).toString();
    return `${origin}/seg?u=${b64urlEncode(abs)}`;
  }).join("\n");
}

async function hlsProxy(url, id) {
  const cdnWanted = (url.searchParams.get("cdn") || "hs").toUpperCase();
  const ratio = url.searchParams.get("ratio") || "";
  let room;
  try { room = await fetchRoom(id); } catch (e) { return text("查询虎牙接口失败", 502); }
  if (!room || !room.live || room.lines.length === 0) return text("主播未开播", 404);
  const line = pickLine(room.lines, cdnWanted);
  const streamUrl = buildStreamUrl(line, "hls", ratio);
  if (!streamUrl) return text("未找到可用直播线路", 502);
  const resp = await fetch(streamUrl, { headers: UPSTREAM_HEADERS, cf: { cacheTtl: 0, cacheEverything: false } });
  if (!resp.ok) return text("上游播放列表请求失败 " + resp.status, 502);
  const body = await resp.text();
  const rewritten = url.searchParams.get("seg") === "direct"
    ? body.split("\n").map((line) => {
        const t = line.trim();
        if (!t || t.startsWith("#")) return line;
        return new URL(t, streamUrl).toString();
      }).join("\n")
    : rewritePlaylist(body, streamUrl, url.origin);
  const debug = url.searchParams.get("debug") === "1";
  return new Response(rewritten, {
    status: 200,
    headers: {
      "Content-Type": debug ? "text/plain; charset=utf-8" : "application/vnd.apple.mpegurl; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}


async function flvProxy(url, id) {
  const cdnWanted = (url.searchParams.get("cdn") || "hs").toUpperCase();
  const ratio = url.searchParams.get("ratio") || "";
  let room;
  try { room = await fetchRoom(id); } catch (e) { return text("查询虎牙接口失败", 502); }
  if (!room || !room.live || room.lines.length === 0) return text("主播未开播", 404);
  const line = pickLine(room.lines, cdnWanted);
  const streamUrl = buildStreamUrl(line, "flv", ratio);
  if (!streamUrl) return text("未找到可用直播线路", 502);
  const resp = await fetch(streamUrl, { headers: UPSTREAM_HEADERS, cf: { cacheTtl: 0, cacheEverything: false } });
  if (!resp.ok || !resp.body) return text("上游直播流请求失败 " + resp.status, 502);
  return new Response(resp.body, {
    status: 200,
    headers: {
      "Content-Type": "video/x-flv",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

async function segProxy(url) {
  let target;
  try { target = b64urlDecode(url.searchParams.get("u") || ""); } catch (e) { return text("bad u", 400); }
  let tu;
  try { tu = new URL(target); } catch (e) { return text("bad url", 400); }
  if (!/(^|\.)huya\.com$/i.test(tu.hostname)) return text("host not allowed", 403);
  const resp = await fetch(tu.toString(), { headers: UPSTREAM_HEADERS, cf: { cacheTtl: 0, cacheEverything: false } });
  if (!resp.ok) return text("上游分片请求失败 " + resp.status, 502);
  const ct = resp.headers.get("content-type") || "";
  if (tu.pathname.endsWith(".m3u8") || ct.includes("mpegurl")) {
    const body = await resp.text();
    return new Response(rewritePlaylist(body, tu.toString(), url.origin), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
  return new Response(resp.body, {
    status: 200,
    headers: {
      "Content-Type": ct || "video/mp2t",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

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
  <p class="sub">输入虎牙直播房间号，生成 M3U 订阅地址，填进电视或手机播放器就能看直播。每次点开频道都会实时生成最新直播地址，订阅不会过期。</p>

  <div class="card">
    <label for="room">虎牙房间号</label>
    <div class="row">
      <input id="room" inputmode="numeric" placeholder="例如 30287258" autocomplete="off">
      <button id="gen" type="button">生成 M3U 订阅</button>
    </div>
    <div class="result" id="result">
      <label>M3U 订阅地址（填进电视/手机播放器的订阅里）</label>
      <div class="linkbox" id="m3usingle"></div>
      <label>单频道播放链接（备用）</label>
      <div class="linkbox" id="link"></div>
      <div class="row">
        <button id="copysingle" type="button">复制 M3U 订阅</button>
        <button id="copy" type="button" class="ghost">复制播放链接</button>
        <button id="open" type="button" class="ghost">直接打开测试</button>
      </div>
    </div>
    <p class="hint">房间号就是虎牙直播间地址里的数字，例如 huya.com/<b>30287258</b>。也可以直接用 <code>${origin}/?id=房间号</code>，加 <code>&amp;type=hls</code> 可切换 HLS 格式。</p>
  </div>

  <div class="card" style="margin-top:18px">
    <label>M3U 订阅（预置影视/电视剧频道，填进播放器订阅即可）</label>
    <div class="linkbox" id="m3ulink"></div>
    <div class="row">
      <button id="copym3u" type="button">复制订阅地址</button>
      <button id="openm3u" type="button" class="ghost">查看频道列表</button>
    </div>
    <p class="hint">也可以自定义：<code>${origin}/m3u?ids=房间号1,房间号2</code> 生成你自己的频道列表。</p>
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
    document.getElementById('m3usingle').textContent = location.origin + '/m3u?ids=' + id;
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
  var m3u = location.origin + '/live.m3u';
  document.getElementById('m3ulink').textContent = m3u;
  document.getElementById('copym3u').onclick = function () {
    if (navigator.clipboard) navigator.clipboard.writeText(m3u).then(function () { alert('已复制'); });
  };
  document.getElementById('openm3u').onclick = function () { window.open(m3u, '_blank'); };
  document.getElementById('copysingle').onclick = function () {
    var id = room.value.trim();
    if (!/^\d{1,12}$/.test(id)) { alert('请输入纯数字房间号'); return; }
    var u = location.origin + '/m3u?ids=' + id;
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { alert('已复制'); });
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
