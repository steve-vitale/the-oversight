# Outstanding PR reconciliation

PRs 122 and 123 are ancestors of PR 124 (57b16a0d92b871a6c5df7700f4b05cb4f54a32c6). Their complete runtime/observer, measurement and three proof-test changes were ported together from a628aeaf3b7c3f2b0bca1a5f4baf58cef1c100e4. All seven original compressed neutral panels are retained unchanged at their original paths as historical evidence. Their balance-proof pointer is deliberately superseded by the fresh integration-neutral-r3 panel and real updater, not reused as clearance for the new runtime.

PR 125 (5312fe6ed3f14b890ae98facdef5bd4b95584317) changes only scripts/test-village-bond-path-20261012.js; its rally and no-grant controls were ported completely. Both port sets pass the integration checks. A subsequent ancestry-only merge records these already reconciled PR tips without replaying stale proof pointers. GitHub PR metadata remains unchanged until the publishing workflow incorporates this branch.

PR 1 was superseded according to the retained Muse acknowledgment and is not reintroduced. The resident handoff f416b19c remains a selective recovery, not an assertion that its entire broad WIP tree is merged.
