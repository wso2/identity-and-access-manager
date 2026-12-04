<a href="https://choreolabs.com">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="frontend/apps/console/public/assets/images/logo-inverted.svg" />
<source media="(prefers-color-scheme: light)" srcset="frontend/apps/console/public/assets/images/logo.svg" />
<img src="frontend/apps/console/public/assets/images/logo.svg" alt="Choreo Identity & Access Management" width="60%" />
</picture>
</a>

# Choreo Identity & Access Management

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![GitHub last commit](https://img.shields.io/github/last-commit/wso2/identity-and-access-manager.svg)](https://github.com/wso2/identity-and-access-manager/commits/main)
[![GitHub issues](https://img.shields.io/github/issues/wso2/identity-and-access-manager.svg)](https://github.com/wso2/identity-and-access-manager/issues)

---

Choreo Identity & Access Management, from [Choreo Labs](https://choreolabs.com), is a lightweight, open-source IAM stack built to secure access for humans, AI agents, and machines.

Designed for the agentic era, it provides a developer-first IAM stack and supporting tools for securing applications, APIs, services, and agent-driven workflows. It works across traditional and decentralized identity ecosystems, with post-quantum-ready security built in from the start.

Its core design goals are:
- **Agent-native identity:** Manage AI agents as first-class identities with delegated authority, consent-aware access, traceability, and support for issuing verifiable credentials to agents. IAM capabilities are exposed through interfaces that agents can use safely and programmatically.
- **Post-quantum-safe by design:** Build on a crypto-agile foundation where algorithms, key types, signing methods, and token protection mechanisms can evolve over time, including support for post-quantum-safe algorithms and hybrid transition approaches across key management, credential issuance, assertions, and secure service-to-service communication.
- **Decentralized identity:** Make it practical for service providers to consume, verify, and trust decentralized identity in real-world applications, including DIDs, verifiable credentials, digital wallets, trust registries, and issuer-verifier-holder interaction models.
- **Lightweight runtime with GitOps support:** Provide a lightweight, containerized runtime that can run across on-premises and cloud environments, with declarative identity flows, policies, and configuration suitable for automation, versioning, and GitOps practices.


## Getting Started

### Prerequisites

- Go (version from [backend/go.mod](backend/go.mod))
- Node.js (version from [.nvmrc](.nvmrc)) and pnpm (the build installs pnpm if it is missing)
- `zip`, `curl`, `openssl` and `lsof` on the PATH (macOS and Linux)
- On Windows: PowerShell 7 or later and `sqlite3` on the PATH

### Build and run the quickstart

The quickstart pack runs a Control Plane and a Data Plane that are already wired together. From the repository root:

```bash
./build.sh build_frontend
./build.sh build_quickstart

cd target/dist
unzip thunderid-[0-9]*.zip
cd thunderid-[0-9]*/
./setup.sh   # once
./start.sh
```

Or build and start it in one step with `make run`.

| What | URL |
|---|---|
| Control Plane console | https://localhost:8095/console |
| Data Plane Admin Console | https://localhost:8090/console |
| Data Plane login | https://localhost:8090/gate |

The pack uses a self-signed certificate, so accept the browser warning once. `setup.sh` asks for the administrator accounts the first time it runs. See [quickstart/README.md](quickstart/README.md) for the full walkthrough, Windows steps, and troubleshooting.


## Architecture

<img src="docs/static/assets/images/readme/architecture.png" alt="Architecture: a control plane that authors configuration and a data plane that runs authentication" width="100%" />

- **Data Plane** ([backend/cmd/server](backend/cmd/server)): where users authenticate. Issues tokens, runs the login flows, and serves the login UI and admin console.
- **Control Plane** ([backend/cmd/cpserver](backend/cmd/cpserver)): where configuration is authored. Serves the management APIs and console, and applies configuration versions to the data planes it manages.

See [ARCHITECTURE.md](ARCHITECTURE.md) for details.


## Features

* **Identity Management**
    * Humans, AI agents, and machines as first-class identity types
    * Hierarchical organizational units (OUs) and groups

* **Standards**
    * OAuth 2.1 and OpenID Connect, with PAR and PKCE
    * Verifiable Credentials: OpenID4VCI (issuance) and OpenID4VP (verification)
    * WebAuthn / passkeys
    * IdP federation: Google, Microsoft, GitHub, and any OIDC or SAML provider

* **Decentralized Identity**
    * Issue Verifiable Credentials to user wallets from configurable credential templates
    * Verify presented credentials against presentation definitions and trust anchors
    * Use them on their own, or as part of an identity journey

* **User Journeys**
    * Login, registration, and recovery defined as journeys
    * 20+ built-in executors: password, passkey, OTP, social login, consent, and more
    * Orchestratable in the server or the application
    * Themeable end-user UI

* **Authorization**
    * Hierarchical resources with derived permissions
    * Role-based access control across users, agents, and applications
    * Consent management with user-facing review

* **Developer Experience**
    * Console UI, REST APIs, and SDKs
    * MCP server for managing and querying IAM from AI agents

* **Declarative and GitOps-Ready**
    * YAML resource definitions for every entity
    * Immutable runtime


## Documentation

The product documentation lives in [docs/content](docs/content). API definitions are in [api](api).


## Reporting Issues

Report bugs and feature requests through [GitHub issues](https://github.com/wso2/identity-and-access-manager/issues). Please check the existing issues before opening a new one.

**Do not report security vulnerabilities through public GitHub issues.** Report them privately through [GitHub Security Advisories](https://github.com/wso2/identity-and-access-manager/security/advisories).


## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Run `make help` for the available build, test, and run targets, and `make pr_checks` before opening a pull request.


<<<<<<< 537b1b4bdde4694725cc663421ab48d57ee03c49
## Acknowledgements
=======
## Community

* **Chat:** talk with ThunderID contributors in [`#thunderid-dev`](https://discord.com/channels/905194001349627914/1562155954521374752) on the LF Decentralized Trust Discord.
* **Ideas and design:** start a thread on [GitHub Discussions](https://github.com/thunder-id/thunderid/discussions). Design decisions are recorded there, so bring anything that comes out of a Discord conversation back to a discussion.
* **Bugs and feature requests:** open an [issue](https://github.com/thunder-id/thunderid/issues/new/choose).
* **Security vulnerabilities:** do not report them in public channels. Follow the [security policy](SECURITY.md).


## Governance
>>>>>>> 9ca8ba0afa4431aad098fb9cc1736a3c056b5258

This project is built on [ThunderID](https://github.com/thunder-id/thunderid), an open-source IAM stack.


## License

Copyright (c) 2026, Choreo Labs LLC. Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).
