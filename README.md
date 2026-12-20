# huyatv

虎牙直播房间号解析站，部署在 Cloudflare Worker，域名 huyatv.us.ci。

- `/?id=房间号` 302 跳转实时直播流 (FLV, HS 线路优先)
- `/?id=房间号&type=hls` HLS 格式
- `/?id=房间号&cdn=al|tx|hs` 指定线路
- `/api?id=房间号` JSON 房间信息

每次请求实时查询虎牙接口生成新地址，禁用缓存。
