# huyatv

虎牙直播房间号解析站，部署在 Cloudflare Worker，域名 huyatv.us.ci。

- `/?id=房间号` 302 跳转实时直播流 (FLV, HS 线路优先)
- `/?id=房间号&type=hls` HLS 格式
- `/?id=房间号&cdn=al|tx|hs` 指定线路
- `/api?id=房间号` JSON 房间信息
- `/live.m3u` 预置 89 个影视/电视剧频道订阅
- `/m3u?ids=房间号1,房间号2` 自定义频道订阅

每次请求实时查询虎牙接口生成新地址，禁用缓存。
