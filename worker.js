// huyatv.us.ci — 虎牙直播房间号解析
// 用法: /?id=房间号            -> 302 跳转到实时直播流 (FLV)
//       /?id=房间号&type=hls   -> HLS (m3u8)
//       /?id=房间号&cdn=tx     -> 指定线路 al / tx / hs (默认 hs 优先)
//       /api?id=房间号         -> JSON 房间信息
// 每次请求都实时向虎牙查询并生成新地址，禁用缓存。

const CDN_ORDER = ["HS", "TX", "AL"]; // HS 线路 antiCode 可复用、重连更稳，优先

// 预置频道：虎牙影视/电视剧房间（来自用户现有订阅清单，房间号固定）
const CHANNELS = [{"id": "11602081", "name": "三国演义", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/三国演义.png"}, {"id": "26355866", "name": "与凤行", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "26355767", "name": "乌龙闯情关", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/乌龙闯情关.png"}, {"id": "30080238", "name": "亮剑", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/亮剑.png"}, {"id": "23734256", "name": "使徒行者", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11342403", "name": "倚天屠龙记", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/倚天屠龙记苏有朋.png"}, {"id": "23734246", "name": "倚天屠龙记", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465856", "name": "刑事侦缉档案", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465852", "name": "创世纪", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "26355763", "name": "唐诡之西行", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11342430", "name": "士兵突击", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/士兵突击.png"}, {"id": "29465850", "name": "大唐双龙传", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23865161", "name": "大时代", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23903130", "name": "大秦赋", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "20985816", "name": "天龙八部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/天龙八部.png"}, {"id": "29465868", "name": "如懿传", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "29465853", "name": "妙手仁心", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "30080146", "name": "寻秦记", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465849", "name": "封神榜", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23824164", "name": "射雕英雄传", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11352958", "name": "少年包青天第一部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/少年包青天1.png"}, {"id": "11342425", "name": "少年包青天第二部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/少年包青天2.png"}, {"id": "11352960", "name": "庆余年", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/庆余年.png"}, {"id": "11342418", "name": "康熙微服私访记", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11352940", "name": "康熙王朝", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/康熙王朝.png"}, {"id": "26355864", "name": "延禧攻略", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/延禧攻略.png"}, {"id": "29465855", "name": "扫黄先锋", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11352944", "name": "新三国", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/新三国.png"}, {"id": "11342384", "name": "新水浒传", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/新水浒.png"}, {"id": "30080233", "name": "无心法师", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23860039", "name": "柳舟计", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "26355765", "name": "梦中的那片海", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "29465854", "name": "楚汉骄雄", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23734169", "name": "永夜星河", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "23863804", "name": "法政先锋", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465851", "name": "洗冤录", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23903123", "name": "活佛济公3", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23865036", "name": "流水迢迢", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11336726", "name": "爱情公寓", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/爱情公寓.png"}, {"id": "29982636", "name": "特种兵之火凤凰", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/特种兵之火凤凰.png"}, {"id": "23865142", "name": "玫瑰的故事", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "11352964", "name": "神雕侠侣", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/神雕侠侣.png"}, {"id": "26355790", "name": "笑傲江湖", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/笑傲江湖.png"}, {"id": "29465858", "name": "笑看风云", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11352975", "name": "芈月传", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "26355861", "name": "西游记", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/电视剧.png"}, {"id": "29465859", "name": "西游记2", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23863796", "name": "野蛮亲家", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465847", "name": "金枝欲孽", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "23903183", "name": "鉴证实录", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11342396", "name": "铁齿铜牙纪晓岚", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/铁齿铜牙纪晓岚.png"}, {"id": "29465857", "name": "陀枪师姐", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "29465862", "name": "陈情令", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/陈情令.png"}, {"id": "29580970", "name": "雪豹", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/雪豹.png"}, {"id": "11352898", "name": "鬼吹灯之云南虫谷", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/云南虫谷.png"}, {"id": "11602075", "name": "鬼吹灯之怒晴湘西", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/怒晴湘西.png"}, {"id": "11352871", "name": "鬼吹灯之精绝古城", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/精绝古城.png"}, {"id": "29465863", "name": "鬼吹灯之龙岭迷窟", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/龙岭迷窟.png"}, {"id": "23650774", "name": "鹿鼎记", "group": "电视剧频道", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/埋堆堆.png"}, {"id": "11342424", "name": "刘德华电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352941", "name": "功夫电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "29982675", "name": "古天乐电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342412", "name": "周星驰电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342428", "name": "宇宙科幻合集", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059581", "name": "强森电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059577", "name": "怪兽电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342386", "name": "成龙电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059574", "name": "战争电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342390", "name": "李连杰电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342421", "name": "林正英电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059579", "name": "枪战电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342427", "name": "武侠电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11601968", "name": "沈腾电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "30080229", "name": "狄仁杰电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342414", "name": "玄幻电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11602058", "name": "王晶电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352935", "name": "甄子丹电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352962", "name": "罪犯电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "21059585", "name": "谍战电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11601986", "name": "贺岁电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11342435", "name": "金庸武侠", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11352876", "name": "黄渤电影", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/虎牙直播.png"}, {"id": "11601966", "name": "七龙珠", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/七龙珠.png"}, {"id": "11342413", "name": "中华小当家", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/中华小当家.png"}, {"id": "30080236", "name": "名侦探柯南", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/名侦探柯南.png"}, {"id": "11601963", "name": "哆啦A梦", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/哆啦A梦.png"}, {"id": "23865080", "name": "喜羊羊与灰太狼", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/喜羊羊灰太狼.png"}, {"id": "11352879", "name": "猫和老鼠", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/猫和老鼠.png"}, {"id": "23749096", "name": "精灵宝可梦", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/精灵宝可梦.png"}];

const DOUYU_CHANNELS = [{"id": "5908256", "name": "新三国（斗鱼）", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/新三国.png", "platform": "douyu"}, {"id": "4105989", "name": "爱情公寓（斗鱼）", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/爱情公寓.png", "platform": "douyu"}, {"id": "6027991", "name": "神探狄仁杰第三部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/神探狄仁杰3.png", "platform": "douyu"}, {"id": "12655359", "name": "神探狄仁杰第二部", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/神探狄仁杰2.png", "platform": "douyu"}, {"id": "3113309", "name": "西游记续集", "group": "电视剧频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/西游记续集.png", "platform": "douyu"}, {"id": "74374", "name": "冰冰影剧", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "747764", "name": "刀刀影院", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "3928", "name": "华语影视", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "2793084", "name": "古装武侠", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "4549169", "name": "橙记港剧", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "5522351", "name": "热门港剧", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "9661369", "name": "贝爷求生", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "4246519", "name": "邵氏影院", "group": "点播电影", "logo": "https://gitee.com/suxuang/logo/raw/master/mylogo/斗鱼.png", "platform": "douyu"}, {"id": "3949681", "name": "海绵宝宝", "group": "动画频道", "logo": "https://ghproxy.net/raw.githubusercontent.com/suxuang/myIPTV/main/img/海绵宝宝.png", "platform": "douyu"}];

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

    const douyuMatch = path.match(/^\/douyu\/(\d{1,12})$/);
    if (douyuMatch) return douyuPlay(url, douyuMatch[1]);
    const douyinShareMatch = path.match(/^\/douyin\/share\/([A-Za-z0-9_-]+)\.m3u8$/);
    if (douyinShareMatch) return douyinSharePlay(url, douyinShareMatch[1]);
    const ksShareMatch = path.match(/^\/kuaishou\/share\/([A-Za-z0-9_-]+)\.m3u8$/);
    if (ksShareMatch) return kuaishouSharePlay(url, ksShareMatch[1]);
    const douyinMatch = path.match(/^\/douyin\/(\d{1,15})\.m3u8$/);
    if (douyinMatch) return douyinPlay(url, douyinMatch[1]);
    if (path === "/api/douyu" || path === "/api/douyin") {
      const pid = url.searchParams.get("id") || "";
      if (!/^\d{1,15}$/.test(pid)) return text("房间号格式不对，应为纯数字", 400);
      return path === "/api/douyu" ? douyuApi(pid) : douyinApi(pid);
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
  const platform = (url.searchParams.get("platform") || "huya").toLowerCase();
  let list;
  if (idsParam && platform === "douyu") {
    const ids = idsParam.split(",").map((s) => s.trim()).filter((s) => /^\d{1,12}$/.test(s)).slice(0, 100);
    list = await Promise.all(ids.map(async (id) => {
      let name = "斗鱼 " + id;
      try { const r = await fetchDouyuInfo(id); if (r && r.nick) name = r.nick; } catch (e) {}
      return { id, name, group: "斗鱼直播", logo: "", platform };
    }));
  } else if (platform === "douyin" && url.searchParams.get("share")) {
    const code = url.searchParams.get("share").replace(/[^A-Za-z0-9_-]/g, "");
    let name = "抖音直播";
    try { const r = await fetchDouyinShare(code); if (r && r.nick) name = r.nick; } catch (e) {}
    list = [{ id: code, name, group: "抖音直播", logo: "", platform: "douyin-share" }];
  } else if (platform === "kuaishou" && url.searchParams.get("share")) {
    const code = url.searchParams.get("share").replace(/[^A-Za-z0-9_-]/g, "");
    let name = "快手直播";
    try { const r = await fetchKuaishouShare(code); if (r && r.nick) name = r.nick; } catch (e) {}
    list = [{ id: code, name, group: "快手直播", logo: "", platform: "kuaishou-share" }];
  } else if (idsParam && platform === "douyin") {
    const ids = idsParam.split(",").map((s) => s.trim()).filter((s) => /^\d{1,15}$/.test(s)).slice(0, 100);
    list = await Promise.all(ids.map(async (id) => {
      let name = "抖音 " + id;
      try { const r = await fetchDouyin(id); if (r && r.nick) name = r.nick; } catch (e) {}
      return { id, name, group: "抖音直播", logo: "", platform };
    }));
  } else if (idsParam) {
    const ids = idsParam.split(",").map((s) => s.trim()).filter((s) => /^\d{1,12}$/.test(s)).slice(0, 100);
    list = await Promise.all(ids.map(async (id) => {
      let name = "虎牙 " + id;
      try { const r = await fetchRoom(id); if (r && r.nick) name = r.nick; } catch (e) {}
      return { id, name, group: "虎牙直播", logo: "" };
    }));
  } else {
    list = CHANNELS.concat(DOUYU_CHANNELS);
  }
  const esc = (s) => String(s || "").replace(/"/g, "");
  let out = "#EXTM3U\n";
  for (const c of list) {
    out += `#EXTINF:-1 tvg-id="${c.id}" tvg-logo="${esc(c.logo)}" group-title="${esc(c.group)}",${c.name}\n`;
    if (c.platform === "douyu") {
      out += `${url.origin}/douyu/${c.id}\n`;
    } else if (c.platform === "douyin-share") {
      out += `${url.origin}/douyin/share/${c.id}.m3u8\n`;
    } else if (c.platform === "kuaishou-share") {
      out += `${url.origin}/kuaishou/share/${c.id}.m3u8\n`;
    } else if (c.platform === "douyin") {
      out += `${url.origin}/douyin/${c.id}.m3u8\n`;
    } else if (url.searchParams.get("mode") === "proxy") {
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

// Douyu sign without eval: replay outer decryptor ops, parse inner algorithm.
function md5hex(input) {
  const S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const K=[]; for(let i=0;i<64;i++) K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296);
  const bytes=new TextEncoder().encode(input);
  const origLen=bytes.length;
  const paddedLen=Math.ceil((origLen+9)/64)*64;
  const buf=new Uint8Array(paddedLen); buf.set(bytes); buf[origLen]=0x80;
  const dv=new DataView(buf.buffer);
  dv.setUint32(paddedLen-8, (origLen*8)>>>0, true);
  dv.setUint32(paddedLen-4, Math.floor(origLen/536870912), true);
  let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  const rot=(x,c)=>(x<<c)|(x>>>(32-c));
  for(let off=0;off<paddedLen;off+=64){
    const M=[]; for(let i=0;i<16;i++) M[i]=dv.getUint32(off+i*4,true);
    let A=a0,B=b0,C=c0,D=d0;
    for(let i=0;i<64;i++){
      let F,g;
      if(i<16){F=(B&C)|(~B&D);g=i;}
      else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;}
      else if(i<48){F=B^C^D;g=(3*i+5)%16;}
      else{F=C^(B|~D);g=(7*i)%16;}
      const tmp=D; D=C; C=B;
      B=(B+rot((A+F+K[i]+M[g])|0,S[i]))|0;
      A=tmp;
    }
    a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0;
  }
  return [a0,b0,c0,d0].map(x=>{let s='';for(let i=0;i<4;i++)s+=((x>>>(i*8))&0xff).toString(16).padStart(2,'0');return s;}).join('');
}
function parseArray(code, name){
  const m=code.match(new RegExp('var '+name+'=\\[([^\\]]*)\\]'));
  if(!m) return null;
  return m[1].split(',').filter(s=>s.trim()!=='').map(s=>Number(s.trim()));
}
function douyuSign(code, rid, did, tt){
  const ubStart=code.indexOf('function ub98484234');
  if(ubStart<0) throw new Error('ub not found');
  const seg=code.slice(ubStart, code.indexOf('return eval(strc)', ubStart));
  const rk=parseArray(seg,'rk'), k2=parseArray(seg,'k2'), lk=parseArray(seg,'lk'), k=parseArray(seg,'k');
  const vm2=seg.match(/var v\s*=\s*([A-Za-z0-9_$]+)\.slice\(0\)/) || seg.match(/([A-Za-z0-9_$]+)\.slice\(0\)/);
  if(!vm2) throw new Error('douyu sign parse fail len='+code.length+' seg='+seg.slice(0,120).replace(/\s+/g,' '));
  const vname=vm2[1];
  const v=parseArray(code, vname).map(x=>x|0);
  const init=seg.match(/for\(var O=0;O<(\d+);O\+\+\)\{?v\[O\]\^=(0x[0-9a-fA-F]+|\d+)/);
  if(!init) throw new Error('douyu init parse fail seg='+seg.slice(seg.indexOf('slice(0)'),seg.indexOf('slice(0)')+160));
  const initN=Number(init[1]), initX=Number(init[2])|0;
  for(let i=0;i<initN;i++) v[i]^=initX;
  const teaAt=seg.indexOf('for(var I=0;');
  const opsPart=seg.slice(seg.indexOf('}', seg.indexOf('v[O]^='))+1, teaAt);
  const opStmts=opsPart.split(';').map(s=>s.trim()).filter(Boolean);
  let opCount=0;
  for(const st of opStmts){
    let m=st.match(/^v\[(\d+)\](\+=|-=|\^=)lk\[(\d+)\]$/);
    if(m){ opCount++; const i=+m[1], val=lk[+m[3]]|0;
      if(m[2]==='+=') v[i]=(v[i]+val)|0; else if(m[2]==='-=') v[i]=(v[i]-val)|0; else v[i]^=val;
      continue;
    }
    m=st.match(/^v\[(\d+)\]=\(v\[\d+\](<<|>>>)\(+lk\[(\d+)\]%16\)+\)\|\(v\[\d+\](?:<<|>>>)\(32-\(lk\[\d+\]%16\)\)\)$/);
    if(m){ opCount++; const i=+m[1]; const r=(((lk[+m[3]]|0)%16)+16)%16;
      if(m[2]==='<<') v[i]=((v[i]<<r)|(v[i]>>>(32-r)))|0;
      else v[i]=((v[i]>>>r)|(v[i]<<(32-r)))|0;
      continue;
    }
    throw new Error('douyu op unmatched: '+st.slice(0,120));
  }
  const tea=seg.slice(teaAt);
  const tm=tea.match(/v0=v\[I\]\^k2\[(\d+)\],v1=v\[I\+1\]\^k2\[(\d+)\]/);
  if(!tm) throw new Error('douyu tea parse fail tea='+tea.slice(0,160));
  const tm2=tea.match(/v\[I\]=v0\^k2\[(\d+)\];v\[I\+1\]=v1\^k2\[(\d+)\]/);
  if(!tm2) throw new Error('douyu tea2 parse fail');
  const d=0x9E3779B9|0;
  for(let I=0;I<v.length;I+=2){
    let v0=v[I]^(k2[+tm[1]]|0), v1=v[I+1]^(k2[+tm[2]]|0);
    let sum=(d*rk[I/2])|0;
    for(let i=0;i<rk[I/2];i++){
      v1=(v1-(((((v0<<4)^(v0>>>5))+v0)|0)^(sum+(k[(sum>>>11)&3]|0))))|0;
      sum=(sum-d)|0;
      v0=(v0-(((((v1<<4)^(v1>>>5))+v1)|0)^(sum+(k[sum&3]|0))))|0;
    }
    v[I]=v0^(k2[+tm2[1]]|0); v[I+1]=v1^(k2[+tm2[2]]|0);
  }
  for(let O=v.length-1;O>0;O--) v[O]^=v[O-1];
  const fin=tea.match(/v\[(\d+)\]\^=(0x[0-9a-fA-F]+|\d+);var strc/);
  if(fin) v[+fin[1]]^=Number(fin[2])|0;
  let strc='';
  for(const x of v) strc+=String.fromCharCode(x&0xff,(x>>>8)&0xff,(x>>>16)&0xff,(x>>>24)&0xff);
  // inner algorithm
  const verm=strc.match(/"(\d{12})"/);
  if(!verm) throw new Error('douyu inner parse fail strc='+strc.slice(0,120));
  const ver=verm[1];
  const ik2=parseArray(strc,'k2');
  const rb=md5hex(String(rid)+did+tt+ver);
  const re=[];
  for(let i=0;i<rb.length/8;i++) re[i]=(parseInt(rb.substr(i*8,2),16)&0xff)|((parseInt(rb.substr(i*8+2,2),16)<<8)&0xff00)|((parseInt(rb.substr(i*8+4,2),16)<<24)>>>8)|(parseInt(rb.substr(i*8+6,2),16)<<24);
  for(let I=0;I<2;I++){
    let v0=re[I*2],v1=re[I*2+1],sum=0; const delta=0x9e3779b9|0;
    for(let i=0;i<32;i++){
      sum=(sum+delta)|0;
      v0=(v0+(((v1<<4)+(ik2[0]|0))^(v1+sum)^((v1>>>5)+(ik2[1]|0))))|0;
      v1=(v1+(((v0<<4)+(ik2[2]|0))^(v0+sum)^((v0>>>5)+(ik2[3]|0))))|0;
    }
    re[I*2]=v0; re[I*2+1]=v1;
  }
  const opsAt=strc.indexOf('re[0]');
  const opsEnd=strc.indexOf('{var hc=');
  const innerOps=strc.slice(opsAt, opsEnd);
  const iopRe=/re\[(\d+)\](\+=|-=|\^=)k2\[(\d+)\];|re\[(\d+)\]=\(re\[\d+\](>>>|<<)\(+k2\[(\d+)\]%16\)+\)/g;
  let im, iCount=0;
  while((im=iopRe.exec(innerOps))){
    iCount++;
    if(im[2]){ const i=+im[1], val=ik2[+im[3]]|0;
      if(im[2]==='+=') re[i]=(re[i]+val)|0; else if(im[2]==='-=') re[i]=(re[i]-val)|0; else re[i]^=val;
    } else {
      const i=+im[4]; const r=(((ik2[+im[6]]|0)%16)+16)%16;
      if(im[5]==='>>>') re[i]=((re[i]>>>r)|(re[i]<<(32-r)))|0;
      else re[i]=((re[i]<<r)|(re[i]>>>(32-r)))|0;
    }
  }
  const hc='0123456789abcdef';
  const sign=re.map(x=>{let s='';for(let j=0;j<4;j++)s+=hc[(x>>(j*8+4))&15]+hc[(x>>(j*8))&15];return s;}).join('');
  return {v:ver, sign};
}

const DOUYU_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept-Language": "zh-CN,zh;q=0.9",
};

async function fetchDouyuInfo(id) {
  const resp = await fetch(`https://www.douyu.com/betard/${id}`, {
    headers: { ...DOUYU_HEADERS, Referer: `https://www.douyu.com/${id}` },
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!resp.ok) return null;
  const j = await resp.json();
  const r = j.room || {};
  return {
    live: String(r.status) === "1" && r.show_status === 1,
    nick: r.nickname || r.owner_name || "",
    title: r.room_name || "",
  };
}

async function fetchDouyu(id, rate) {
  const info = await fetchDouyuInfo(id);
  if (!info) return null;
  if (!info.live) return { ...info, playUrl: "" };
  const encResp = await fetch(`https://www.douyu.com/swf_api/homeH5Enc?rids=${id}`, {
    headers: { ...DOUYU_HEADERS, Referer: `https://www.douyu.com/${id}` },
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!encResp.ok) throw new Error("enc " + encResp.status);
  const enc = await encResp.json();
  const code = enc.data && enc.data["room" + id];
  if (!code) throw new Error("enc empty");
  const did = crypto.randomUUID().replace(/-/g, "");
  const tt = Math.floor(Date.now() / 1000);
  const { v, sign } = douyuSign(code, id, did, tt);
  const body = new URLSearchParams({
    v, did, tt: String(tt), sign, cdn: "", rate: String(rate ?? 0),
    ver: "Douyu_223061205", rmt: "0", est: "0", hevc: "0", fa: "0", ive: "0",
  });
  const resp = await fetch(`https://www.douyu.com/lapi/live/getH5Play/${id}`, {
    method: "POST",
    headers: {
      ...DOUYU_HEADERS,
      Referer: `https://www.douyu.com/${id}`,
      Origin: "https://www.douyu.com",
      "X-Requested-With": "XMLHttpRequest",
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: `acf_did=${did}; dy_did=${did}`,
    },
    body: body.toString(),
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!resp.ok) throw new Error("play " + resp.status);
  const j = await resp.json();
  if (j.error !== 0 || !j.data || !j.data.rtmp_live) throw new Error("play error " + j.error + " " + (j.msg || ""));
  return { ...info, playUrl: `${j.data.rtmp_url}/${j.data.rtmp_live}`, multirates: j.data.multirates || [] };
}

async function douyuPlay(url, id) {
  const rate = url.searchParams.get("rate");
  let r;
  try { r = await fetchDouyu(id, rate === null ? 0 : Number(rate)); }
  catch (e) { return text("斗鱼解析失败：" + e.message, 502); }
  if (!r) return text("房间不存在或接口无数据", 404);
  if (!r.live || !r.playUrl) return text(`主播「${r.nick || id}」当前未开播`, 404);
  return new Response(null, {
    status: 302,
    headers: { Location: r.playUrl, "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" },
  });
}

async function douyuApi(id) {
  try {
    const r = await fetchDouyu(id, 0);
    if (!r) return json({ id, live: false, error: "not found" });
    return json({ id, platform: "douyu", live: r.live, nick: r.nick, title: r.title, multirates: r.multirates || [], play: `/douyu/${id}` });
  } catch (e) {
    return json({ id, platform: "douyu", live: false, error: e.message });
  }
}

const DOUYIN_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept-Language": "zh-CN,zh;q=0.9",
};

async function fetchDouyinOnce(webRid) {
  let cookie = "";
  try {
    const home = await fetch("https://live.douyin.com/", {
      headers: DOUYIN_HEADERS,
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    let setCookies = home.headers.getSetCookie ? home.headers.getSetCookie() : [];
    if (!setCookies.length && home.headers.get("set-cookie")) setCookies = [home.headers.get("set-cookie")];
    cookie = setCookies.map((c) => c.split(";")[0]).join("; ");
    globalThis.__dyDebug = "home=" + home.status + " cookies=" + setCookies.map((c) => c.split("=")[0]).join(",");
    if (!cookie.includes("ttwid=")) {
      // 首页没发 ttwid 时，走字节 ttwid 注册接口自己申请
      const reg = await fetch("https://ttwid.bytedance.com/ttwid/union/register/", {
        method: "POST",
        headers: { ...DOUYIN_HEADERS, "Content-Type": "application/json" },
        body: JSON.stringify({ region: "cn", aid: 1768, needFid: false, service: "www.ixigua.com", migrate_info: { ticket: "", source: "node" }, cbUrlProtocol: "https", union: true }),
        cf: { cacheTtl: 0, cacheEverything: false },
      });
      let regCookies = reg.headers.getSetCookie ? reg.headers.getSetCookie() : [];
      if (!regCookies.length && reg.headers.get("set-cookie")) regCookies = [reg.headers.get("set-cookie")];
      const regCookie = regCookies.map((c) => c.split(";")[0]).join("; ");
      globalThis.__dyDebug += " reg=" + reg.status + " regCookies=" + regCookies.map((c) => c.split("=")[0]).join(",");
      if (regCookie) cookie = cookie ? cookie + "; " + regCookie : regCookie;
    }
  } catch (e) {}
  const params = new URLSearchParams({
    aid: "6383", app_name: "douyin_web", live_id: "1", device_platform: "web",
    language: "zh-CN", enter_from: "web_live", cookie_enabled: "true",
    screen_width: "1920", screen_height: "1080", browser_language: "zh-CN",
    browser_platform: "Win32", browser_name: "Chrome", browser_version: "120.0.0.0",
    web_rid: webRid,
  });
  const resp = await fetch(`https://live.douyin.com/webcast/room/web/enter/?${params}`, {
    headers: { ...DOUYIN_HEADERS, Referer: `https://live.douyin.com/${webRid}`, ...(cookie ? { Cookie: cookie } : {}) },
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  const bodyText = await resp.text();
  if (!bodyText) return null;
  const j = JSON.parse(bodyText);
  const room = j.data && j.data.data && j.data.data[0];
  if (!room) return null;
  const su = room.stream_url || {};
  const hlsMap = su.hls_pull_url_map || {};
  const flvMap = su.flv_pull_url || {};
  return {
    live: String(room.status) === "2",
    nick: (room.owner && room.owner.nickname) || "",
    title: room.title || "",
    hls: hlsMap.FULL_HD1 || hlsMap.HD1 || su.hls_pull_url || "",
    flv: flvMap.FULL_HD1 || flvMap.HD1 || "",
  };
}

async function fetchDouyin(webRid) {
  // 抖音风控时好时坏：换 cookie 重试几次（参考同类站服务端带 ttwid 请求的做法）
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetchDouyinOnce(webRid);
      if (r) return r;
    } catch (e) {}
  }
  throw new Error("抖音接口空响应（可能被风控拦截） " + (globalThis.__dyDebug || ""));
}


async function resolveDouyinShareOnce(code, ua) {
  // v.douyin.com 对不同出口/UA 的跳转不稳定：手动跟多跳，
  // 每跳的 Location 和最终页面正文里都找 reflow 房间 id / web_rid。
  let next = `https://v.douyin.com/${code}/`;
  let lastInfo = "";
  for (let hop = 0; hop < 4 && next; hop++) {
    const resp = await fetch(next, {
      headers: { "User-Agent": ua, "Accept-Language": "zh-CN,zh;q=0.9" },
      redirect: "manual",
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    const loc = resp.headers.get("location") || "";
    lastInfo = "status=" + resp.status + " loc=" + (loc ? loc.split("?")[0].slice(0, 90) : "-");
    const m = loc.match(/reflow\/(\d+)/) || loc.match(/[?&]room_id=(\d{10,})/);
    if (m) return { roomId: m[1] };
    const wm = loc.match(/live\.douyin\.com\/(\d{6,})/);
    if (wm) return { webRid: wm[1] };
    if (resp.status >= 300 && resp.status < 400 && loc) {
      next = new URL(loc, next).toString();
      continue;
    }
    const body = await resp.text().catch(() => "");
    const bm = body.match(/reflow\/(\d{10,})/) || body.match(/"room_id"\s*:\s*"?(\d{10,})/);
    if (bm) return { roomId: bm[1] };
    const bw = body.match(/"web_rid"\s*:\s*"?(\d{6,})/);
    if (bw) return { webRid: bw[1] };
    break;
  }
  throw new Error("分享链接解析失败 " + lastInfo);
}

async function fetchDouyinShare(code) {
  const uas = [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
    "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
    DOUYIN_HEADERS["User-Agent"],
  ];
  let resolved = null;
  let lastErr = null;
  for (const ua of uas) {
    try { resolved = await resolveDouyinShareOnce(code, ua); break; }
    catch (e) { lastErr = e; }
  }
  if (!resolved) throw lastErr || new Error("分享链接解析失败");
  if (resolved.webRid) return fetchDouyin(resolved.webRid);
  const info = await fetch(`https://webcast.amemv.com/webcast/room/reflow/info/?room_id=${resolved.roomId}&type_id=0&live_id=1&app_id=1128`, {
    headers: { "User-Agent": uas[0] },
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  const j = await info.json();
  const room = j.data && j.data.room;
  if (!room) return null;
  const su = room.stream_url || {};
  const hlsMap = su.hls_pull_url_map || {};
  const flvMap = su.flv_pull_url || {};
  const out = {
    live: String(room.status) === "2",
    nick: (j.data.user && j.data.user.nickname) || (room.owner && room.owner.nickname) || "",
    title: room.title || "",
    hls: hlsMap.FULL_HD1 || hlsMap.HD1 || su.hls_pull_url || "",
    flv: flvMap.FULL_HD1 || flvMap.HD1 || "",
  };
  // reflow 没给流时，用 owner.web_rid 走已验证通的网页进房接口
  if (out.live && !out.hls && !out.flv && room.owner && room.owner.web_rid) {
    try { return await fetchDouyin(String(room.owner.web_rid)); } catch (e) {}
  }
  return out;
}

async function douyinSharePlay(url, code) {
  let r;
  try { r = await fetchDouyinShare(code); }
  catch (e) { return text("抖音分享链接解析失败：" + e.message, 502); }
  if (!r) return text("房间不存在或接口无数据", 404);
  if (!r.live || (!r.hls && !r.flv)) return text(`主播「${r.nick || code}」当前未开播`, 404);
  const hlsUrl = r.hls.startsWith("http://") ? "https://" + r.hls.slice(7) : r.hls;
  try {
    const resp = await fetch(hlsUrl, {
      headers: { ...DOUYIN_HEADERS, Referer: "https://live.douyin.com/" },
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    if (resp.ok) {
      const body = await resp.text();
      if (body.includes("#EXTM3U")) {
        const rewritten = body.split("\n").map((line) => {
          const t = line.trim();
          if (!t || t.startsWith("#")) return line;
          return new URL(t, hlsUrl).toString();
        }).join("\n");
        return new Response(rewritten, {
          status: 200,
          headers: { "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" },
        });
      }
    }
  } catch (e) {}
  return new Response(null, { status: 302, headers: { Location: hlsUrl, "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
}


const KUAISHOU_HEADERS = {
  "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  "Accept-Language": "zh-CN,zh;q=0.9",
};

async function fetchKuaishouShare(code) {
  // 快手匿名接口被风控；手机分享链接落地页 SSR 里有直播流，匿名可取
  const resp = await fetch(`https://v.kuaishou.com/${code}`, {
    headers: KUAISHOU_HEADERS,
    redirect: "follow",
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  const html = (await resp.text()).replace(/\\u002F/g, "/").replace(/\\\//g, "/");
  const nickM = html.match(/"user_name":"([^"]+)"/) || html.match(/"userName":"([^"]+)"/) || html.match(/"name":"([^"]+)","description"/);
  const capM = html.match(/"caption":"([^"]*)"/);
  const living = /"living":true/.test(html);
  // 收集全部 HLS 地址，按档位后缀 L<数字> 取最高档（SdL0 最低，HdL2 蓝光4M）
  let hls = "";
  const allHls = [...html.matchAll(/https:[^"\\ ]+\.m3u8[^"\\ ]*/g)].map((m) => m[0]);
  if (allHls.length) {
    const rank = (u) => { const m = u.match(/L(\d)\.m3u8/); return m ? Number(m[1]) : 0; };
    hls = allHls.sort((a, b) => rank(b) - rank(a))[0];
  }
  return { live: living && !!hls, nick: nickM ? nickM[1] : "", title: capM ? capM[1] : "", hls };
}

async function kuaishouSharePlay(url, code) {
  let r;
  try { r = await fetchKuaishouShare(code); }
  catch (e) { return text("快手分享链接解析失败：" + e.message, 502); }
  if (!r.live) return text(`主播「${r.nick || code}」当前未开播或分享链接已失效`, 404);
  try {
    const resp = await fetch(r.hls, {
      headers: { ...KUAISHOU_HEADERS, Referer: "https://v.m.chenzhongtech.com/" },
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    if (resp.ok) {
      const body = await resp.text();
      if (body.includes("#EXTM3U")) {
        const rewritten = body.split("\n").map((line) => {
          const t = line.trim();
          if (!t || t.startsWith("#")) return line;
          return new URL(t, r.hls).toString();
        }).join("\n");
        return new Response(rewritten, {
          status: 200,
          headers: { "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" },
        });
      }
    }
  } catch (e) {}
  return new Response(null, { status: 302, headers: { Location: r.hls, "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
}

async function douyinPlay(url, id) {
  let r;
  try { r = await fetchDouyin(id); }
  catch (e) { return text("抖音解析失败：" + e.message, 502); }
  if (!r) return text("房间不存在或接口无数据", 404);
  if (!r.live || (!r.hls && !r.flv)) return text(`主播「${r.nick || id}」当前未开播`, 404);
  if (url.searchParams.get("type") === "flv" && r.flv) {
    return new Response(null, { status: 302, headers: { Location: r.flv, "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
  }
  // HLS 只中转列表、分片直连（同虎牙 seg=direct 模式）
  const hlsUrl = r.hls.startsWith("http://") ? "https://" + r.hls.slice(7) : r.hls;
  try {
    const resp = await fetch(hlsUrl, {
      headers: { ...DOUYIN_HEADERS, Referer: "https://live.douyin.com/" },
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    if (resp.ok) {
      const body = await resp.text();
      if (body.includes("#EXTM3U")) {
        const rewritten = body.split("\n").map((line) => {
          const t = line.trim();
          if (!t || t.startsWith("#")) return line;
          return new URL(t, hlsUrl).toString();
        }).join("\n");
        return new Response(rewritten, {
          status: 200,
          headers: { "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" },
        });
      }
    }
  } catch (e) {}
  return new Response(null, { status: 302, headers: { Location: hlsUrl, "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
}

async function douyinApi(id) {
  try {
    const r = await fetchDouyin(id);
    if (!r) return json({ id, platform: "douyin", live: false, error: "not found" });
    return json({ id, platform: "douyin", live: r.live, nick: r.nick, title: r.title, hasHls: !!r.hls, hasFlv: !!r.flv, play: `/douyin/${id}.m3u8` });
  } catch (e) {
    return json({ id, platform: "douyin", live: false, error: e.message });
  }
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
  <h1>直播<span class="accent">解析</span></h1>
  <p class="sub">支持虎牙、斗鱼、抖音、快手。输入直播房间号，生成 M3U 订阅地址，填进电视或手机播放器就能看直播。每次点开频道都会实时生成最新直播地址，订阅不会过期。</p>

  <div class="card">
    <div class="row" style="margin-bottom:14px">
      <button type="button" class="plat" data-p="huya">虎牙</button>
      <button type="button" class="plat ghost" data-p="douyu">斗鱼</button>
      <button type="button" class="plat ghost" data-p="douyin">抖音</button>
      <button type="button" class="plat ghost" data-p="kuaishou">快手</button>
    </div>
    <label for="room" id="roomlabel">虎牙房间号</label>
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
  var platform = 'huya';
  var platNames = { huya: '虎牙', douyu: '斗鱼', douyin: '抖音', kuaishou: '快手' };
  document.querySelectorAll('.plat').forEach(function (b) {
    b.onclick = function () {
      platform = b.getAttribute('data-p');
      document.querySelectorAll('.plat').forEach(function (x) { x.classList.add('ghost'); });
      b.classList.remove('ghost');
      document.getElementById('roomlabel').textContent = platNames[platform] + '房间号';
      result.classList.remove('show');
    };
  });
  function m3uUrl(id) {
    return platform === 'huya'
      ? location.origin + '/m3u?ids=' + id
      : location.origin + '/m3u?platform=' + platform + '&ids=' + id;
  }
  function build() {
    var raw = room.value.trim();
    var ksMatch = raw.match(/v\.kuaishou\.com\/([A-Za-z0-9_-]+)/);
    if (platform === 'kuaishou' && ksMatch) {
      var kcode = ksMatch[1];
      var ku = location.origin + '/kuaishou/share/' + kcode + '.m3u8';
      link.textContent = ku;
      document.getElementById('m3usingle').textContent = location.origin + '/m3u?platform=kuaishou&share=' + kcode;
      result.classList.add('show');
      return ku;
    }
    var shareMatch = raw.match(/v\.douyin\.com\/([A-Za-z0-9_-]+)/);
    if (platform === 'douyin' && shareMatch) {
      var code = shareMatch[1];
      var su = location.origin + '/douyin/share/' + code + '.m3u8';
      link.textContent = su;
      document.getElementById('m3usingle').textContent = location.origin + '/m3u?platform=douyin&share=' + code;
      result.classList.add('show');
      return su;
    }
    var id = raw;
    if (!/^\\d{1,15}$/.test(id)) { alert('请输入纯数字房间号'); room.focus(); return ''; }
    var u = platform === 'huya' ? location.origin + '/hls/' + id + '.m3u8?cdn=hs&seg=direct'
      : platform === 'douyu' ? location.origin + '/douyu/' + id
      : location.origin + '/douyin/' + id + '.m3u8';
    link.textContent = u;
    document.getElementById('m3usingle').textContent = m3uUrl(id);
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
    var u = m3uUrl(id);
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
