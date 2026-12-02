# Frequently Asked Questions (FAQ)

Common troubleshooting tips and solutions when using Wmimo.

## 1. Connection timeout when importing subscription?

• Check if the subscription URL can be downloaded directly in your browser;  
• Verify if your local ISP DNS can resolve the subscription domain;  
• Configure custom DNS (e.g. `223.5.5.5` / `1.1.1.1`) in settings and retry.

## 2. Cannot open web pages after enabling TUN mode?

• Ensure no other VPN or virtual adapter tools are running simultaneously causing route conflicts;  
• Close conflicting software, toggle TUN off and back on in Wmimo;  
• Check if your firewall is blocking outbound connections from the `wmimo-core` process.

## 3. Linux AppImage fails to launch on Ubuntu 24.04?

Ubuntu 24.04 no longer includes legacy libfuse2 by default. Install it via terminal to launch AppImages:

```bash
sudo apt update && sudo apt install libfuse2 -y
```

## 4. Nodes did not refresh after updating profile?

Go to the **Subscriptions** sidebar tab and click the refresh icon on the target subscription card to pull the latest nodes.
