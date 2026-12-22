---
title: Chat_HAND
tagline: A coding agent can ask. Only I can approve.
summary: A control plane that lets ChatGPT direct coding agents on my PC, with local approval, per-project sandboxes and a tamper-evident audit log.
order: 2
category: Agent infrastructure
role: Owner and maintainer
period: '2026'
stack: [Node.js 24, MCP, Windows AppContainer, 'C#', DPAPI, Claude Code, OpenCode]
links: []
accessNote: The repository is private. This page is a sanitized summary of it.
stages:
  implemented: { level: 'yes', note: '19 MCP tools, sandboxed jobs, local approvals and expiring grants.' }
  tested: { level: partly, note: 'Security suites pass. The full repository suite still has one failing check.' }
  verified: { level: partly, note: Real ChatGPT runs with Claude Code. OpenCode is not yet verified that way. }
  production: { level: 'no', note: 'One owner, one Windows PC. Not a hosted or multi-user service.' }
flow:
  caption: One request, from a chat message to a result I can audit.
  steps:
    - { name: Ask, detail: ChatGPT understands the request and calls a tool. }
    - { name: Route, detail: The control plane ties the job to one registered project. }
    - { name: Authorize, detail: 'I approve on the PC, or a limited grant I made earlier applies.' }
    - { name: Execute, detail: A coding agent runs in a new sandbox that reaches only that project. }
    - { name: Verify, detail: The control plane checks what changed. }
    - { name: Report, detail: The result returns to the chat and the audit log keeps the record. }
tone: ink
visual: approval-gate
brief:
  problem: A coding agent runs with all of my rights on the PC, so one wrong instruction can touch the wrong project.
  contribution: I defined the rules, the approval model and each milestone. AI tools wrote the code under my review.
  result: A private prototype I use myself. Real ChatGPT jobs run in a sandbox, and stop when I withdraw approval.
architecture:
  caption: ChatGPT never touches the PC directly. Every job passes one point that I control.
  columns:
    - name: Outside
      parts:
        - { name: ChatGPT, detail: Asks through 19 MCP tools }
        - { name: Outbound tunnel, detail: No open port on the PC }
    - name: Control plane
      parts:
        - { name: Project profiles, detail: 'Which agents, folders and internet access each project allows' }
        - { name: Local approval, detail: Typed on the PC and tied to a hash of the exact request, check: true }
        - { name: Change check, detail: Compares what the job changed, check: true }
    - name: Sandbox
      parts:
        - { name: Windows AppContainer, detail: Created for one job by a small C# launcher }
        - { name: Coding agent, detail: Claude Code or OpenCode }
        - { name: One project folder, detail: Nothing else is reachable }
    - name: Record
      parts:
        - { name: Audit log, detail: 'Chained by hash, so later edits show', check: true }
evidence:
  - { claim: Grants stay inside their limits, check: Grant test suite, result: 30 of 30 passed }
  - { claim: The sandbox holds with real agents, check: Boundary tests with Claude Code and OpenCode on throwaway projects, result: 38 of 38 and 37 of 37 passed }
  - { claim: ChatGPT can run a job, check: 'A read-only Claude Code job, started from ChatGPT under a grant', result: Ran and returned its result }
  - { claim: Withdrawing approval works, check: Revoke every grant and ask again, result: The next job waited for me }
---

## Problem

I work on several projects at once and wanted to direct the work from a ChatGPT conversation. The obstacle is trust. A coding agent normally runs with all of my rights on the PC, so one wrong instruction can touch the wrong project.

## Objective

Let an AI assistant start useful work, while I keep the authority over what runs, where it runs and for how long.

## My contribution

I defined what the system is for, the governance rules and the milestones. I decided that approval stays on the PC, which projects may use the internet, and when each milestone was accepted.

The implementation was written with AI coding tools under my direction and review. The requirements, trade-offs and acceptance decisions are mine.

## Technical decisions

**Approval happens on the PC, not in the chat.** The control plane gets no proof of who pressed "allow" in a chat window, so that button does not count.

**An approval covers one exact request.** It is tied to a hash of the request, the agent program, the sandbox rules and the policy. If any of them changes, the approval stops working.

**An AI caller cannot grant itself authority.** I create grants for routine read-only work by typing in a local terminal. They expire and have a use limit. ChatGPT can revoke them but cannot create them, because removing authority is safe from either side.

**No sandbox, no job.** If isolation cannot be set up, the job stops. There is no fallback that runs unprotected.

**No npm packages in the control plane.** Fewer third-party packages means less to trust in a process that guards everything else.

## Implementation

The control plane is one Node.js process that speaks MCP. It reaches ChatGPT through an outbound tunnel, so no port on the PC is open to the internet. A small C# launcher creates a Windows AppContainer for each job and removes it afterwards.

Jobs run detached, so restarting the control plane does not kill healthy work. The audit log links each record to the previous one by hash, which makes later edits detectable.

## Testing and verification

These results come from the project's recorded evidence in December 2026. The repository is private, so outside readers cannot rerun them.

- **Grant suite:** 30 of 30 passed.
- **Sandbox boundaries:** 38 of 38 passed with Claude Code and 37 of 37 with OpenCode, using the real programs on disposable projects.
- **Refusals tested:** reading secrets, reaching another project, writing outside the approved folder, reusing an approval, and swapping the agent program after approval.
- **Real use:** a read-only Claude Code job started from ChatGPT under a grant, ran in the sandbox and returned its result. After ChatGPT revoked all grants, the next request went back to waiting for my approval.

## Results

The result is a working prototype that I use privately. I make no productivity claim, because I have not measured one.

## Limitations

- It serves one person on one Windows PC, with no accounts and no tenant isolation.
- Internet access is all or nothing for each project. An agent with access could send out any file it can read.
- Secrets are protected by file name and folder. A secret inside an ordinary file is still readable.
- One group of sandbox tests has failed intermittently on a busy machine, so I do not count it as stable.
- Jobs that write files under a grant have not been tested from ChatGPT.
