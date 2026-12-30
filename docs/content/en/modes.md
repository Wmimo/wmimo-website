# Outbound & Routing Modes Guide

Understand the three core outbound modes in Wmimo and switch between them effortlessly.

## ⚙️ Three Core Outbound Modes

| Mode Name | Mechanism | Best Scenario |
| --- | --- | --- |
| **Rule Routing (Rule)** | Smart routing based on rules: Domestic traffic connects directly, foreign traffic routes through proxies. | Everyday primary use (Highly Recommended) |
| **Global Proxy (Global)** | All non-LAN traffic is forcefully routed through a single selected proxy node. | Foreign network debugging or troubleshooting |
| **Direct Connection (Direct)** | All traffic connects directly through local physical network without passing any proxy. | Accessing local services or temporarily disabling proxy |

## ⚡ Latency Benchmark & Smart Routing

In the **Proxy** sidebar tab, click the benchmark button at the top right to measure concurrent latency across every node in the active group.

- **Green Tag (< 80ms)**: Low-latency node;
- **Yellow Tag (80ms ~ 180ms)**: Moderate-latency node;
- **Red Tag (> 180ms or Timeout)**: High-latency or unreachable node.

## 🧭 Sidebar Navigation & Core Routing Options

- Desktop and tablet layouts support a **collapsible / auto-compact sidebar** with smooth single-pass transitions.
- To bind a specific outbound interface or set a policy routing mark, configure `interface-name` and `routing-mark` under **Core Basic Settings**.
