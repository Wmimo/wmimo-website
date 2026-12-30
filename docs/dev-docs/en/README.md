# Wmimo Developer Documentation Hub (`dev-docs/`)

This directory contains the complete developer documentation for **Wmimo**, from low-level architecture to cross-platform releases, organized into three sections: **From-Scratch Tutorials**, **Module Deep-Dive Guides**, and **Topic Reference Manuals**.

```mermaid
flowchart LR
  Hub["dev-docs/ Hub"] --> T["tutorials/ (8 from-scratch guides)"]
  Hub --> M["modules/ (26 module deep dives)"]
  Hub --> R["Topic References (Apple / F-Droid / Benchmarks / Licenses)"]
  M --> M1["core/ (5 core runtime docs)"]
  M --> M2["engine/ (7 business engine docs)"]
  M --> M3["platforms/ (5 OS native docs)"]
  M --> M4["ui/ (9 UI & engineering infra docs)"]
```

## Quick Links

- **Complete Index**: [DEVELOPMENT.md](DEVELOPMENT.md)
- **From-Scratch Tutorials (8 parts)**: [tutorials/README.md](tutorials/README.md)
- **Module Deep-Dive Guides (26 parts)**: [modules/README.md](modules/README.md)

## Topic Reference Documents

| Document | Description |
| :--- | :--- |
| [APPLE_DEVELOPMENT.md](APPLE_DEVELOPMENT.md) | macOS / iOS architecture, signing certificates, and packaging quick reference |
| [FDROID_SUBMISSION.md](FDROID_SUBMISSION.md) | F-Droid official main repository submission workflow and compliance checklist |
| [BENCHMARKS.md](BENCHMARKS.md) | Subscription parsing performance benchmarks and multilingual completeness matrix |
| [LICENSES_AND_COMPONENTS.md](LICENSES_AND_COMPONENTS.md) | Core components and license architecture overview |
| [rust/README.md](../rust/README.md) | Rust Workspace documentation |
| [SECURITY.md](../SECURITY.md) | Security policy, APK SHA-256 certificate fingerprints, and Wintun signature verification |
| [THIRDPARTY_LICENSES.md](../THIRDPARTY_LICENSES.md) | Full third-party dependency license notices |
