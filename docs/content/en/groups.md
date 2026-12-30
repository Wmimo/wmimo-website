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

```yaml
proxy-groups:
  # Auto-select lowest-latency node
  - name: ⚡ Auto Best
    type: url-test
    url: https://cp.cloudflare.com/generate_204
    interval: 300       # Test every 5 minutes
    tolerance: 50       # 50ms tolerance to avoid flapping
    proxies:
      - 🚀 Hong Kong 01
      - 🚀 Japan 01
      - 🚀 Singapore 01

  # Automatic failover group
  - name: 🛡️ Fallback
    type: fallback
    url: https://cp.cloudflare.com/generate_204
    interval: 300
    proxies:
      - 🚀 Hong Kong 01 # Primary node
      - 🚀 Japan 01     # First backup
      - 🚀 US 01        # Final fallback
```
