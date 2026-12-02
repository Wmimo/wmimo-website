# Proxy Groups: Auto-Failover & Load Balancing

Master Proxy Groups scheduling logic for automatic lowest-latency selection and seamless failover.

## 🔀 Common Proxy Group Types Comparison

| Group Type | Algorithm | Mechanism | Best Scenario |
| --- | --- | --- | --- |
| **select** | Manual Selection | User manually clicks the desired outbound node in UI | Everyday regional node selection |
| **url-test** | Lowest Latency | Periodically pings test endpoints to automatically switch to the fastest node | Latency-sensitive browsing and interactive services |
| **fallback** | Health Fallback | Always uses the first available node, automatically failing over down the list | Remote work, long-lived sockets, and critical services |
| **load-balance** | Load Balance | Consistent hashing or round-robin multi-path load balancing | Multi-threaded large file downloads |

## 🛠️ Standard Proxy Groups YAML Configuration

```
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
