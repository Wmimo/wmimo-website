# 策略组实战：延迟优选、自动容灾与负载均衡

掌握 Proxy Groups 调度逻辑，实现最低延迟节点自动选择与节点故障无感切换。

## 🔀 常用策略组类型横向对比

| 策略组类型 | 调度算法 | 核心机制 | 最佳场景 |
| --- | --- | --- | --- |
| **select** | 手动指定 | 用户在界面手动点选出口节点 | 日常主力地区选择 |
| **url-test** | 延迟优选 | 后台定时发起真实测速，自动切到最低延迟节点 | 延迟敏感的日常浏览与交互服务 |
| **fallback** | 故障容灾 | 始终使用第一可用节点，断连时顺位自动切换 | 远程办公、持久化长连接与关键业务 |
| **load-balance** | 负载均衡 | 一致性哈希或轮询并发分流 | 大文件多线程高速下载 |

## 🛠️ 标准策略组 YAML 配置示例

```yaml
proxy-groups:
  # 延迟最低自动优选组
  - name: ⚡ 自动优选
    type: url-test
    url: https://cp.cloudflare.com/generate_204
    interval: 300       # 每 5 分钟测试一次
    tolerance: 50       # 容差 50ms 防止震荡
    proxies:
      - 🚀 香港 01
      - 🚀 日本 01
      - 🚀 新加坡 01

  # 主备自动容灾组
  - name: 🛡️ 故障转移
    type: fallback
    url: https://cp.cloudflare.com/generate_204
    interval: 300
    proxies:
      - 🚀 香港 01      # 主力节点
      - 🚀 日本 01      # 第一备用
      - 🚀 美国 01      # 兜底备用
```
