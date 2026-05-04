---
name: dokploy-mcp
description: Use the Dokploy MCP to manage server infrastructure — deploy apps, manage databases, handle Docker, run backups, check deployments, manage domains, and more. Use when the user asks to deploy, redeploy, stop, start, check logs, create a project, manage a database, configure a domain, trigger a backup, or any infrastructure operation on the Dokploy server.
disable-model-invocation: true
---

# Dokploy MCP

The `dokploy-mcp` MCP server exposes 508 Dokploy API tools. 9 core categories are loaded (configured via `DOKPLOY_ENABLED_TAGS`).

## Available categories (current config)

| Category | Key tools |
|---|---|
| `project` | create, list, update, delete, search projects |
| `application` | create, deploy, redeploy, start, stop, set env vars, configure git/build |
| `compose` | create Docker Compose services, deploy, manage env |
| `deployment` | view history, queue status, centralized deployment view |
| `postgres` | create, deploy, start, stop, manage passwords & ports |
| `server` | server metrics, security, monitoring |
| `docker` | list/restart/remove containers, inspect config |
| `backup` | schedule and manage database backups |
| `domain` | CRUD domains, DNS validation |

## Common workflows

**Deploy an app**
1. Use `project_list` to find the project, or `project_create` to make one
2. Use `application_create` with git provider details
3. Use `application_deploy` to trigger a deployment
4. Use `deployment_list` to check status

**Redeploy existing app**
- Use `application_list` to find the `applicationId`
- Use `application_redeploy` with that ID

**Check deployment status**
- Use `deployment_list` or `deployment_get` with the `applicationId`

**Manage a Postgres DB**
- Use `postgres_create` → `postgres_deploy` → `postgres_get` for connection details

**Configure a domain**
- Use `domain_create` with `applicationId` and the domain name

## Tool naming convention

Tools follow the pattern `{category}_{action}`, e.g.:
- `project_list`, `project_create`, `project_delete`
- `application_deploy`, `application_redeploy`, `application_stop`
- `postgres_create`, `postgres_deploy`, `postgres_get`
- `docker_list_containers`, `docker_restart_container`
- `backup_create`, `backup_list`

## Expanding available tools

To load more categories, update `DOKPLOY_ENABLED_TAGS` in `~/.cursor/mcp.json`:
```
"DOKPLOY_ENABLED_TAGS": "project,application,compose,deployment,postgres,mysql,mongodb,redis,server,docker,backup,domain,notification,ssh-keys,certificates,git-providers"
```

Removing the env var loads all 508 tools (may slow down MCP startup).

## Environment setup

Credentials live in `~/.cursor/mcp.json`:
- `DOKPLOY_URL` — your Dokploy server URL
- `DOKPLOY_API_KEY` — API token from Dokploy Settings → API Keys
