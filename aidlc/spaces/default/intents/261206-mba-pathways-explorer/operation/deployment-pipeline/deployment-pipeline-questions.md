# Deployment Pipeline Questions

No new questions were asked at Minimal depth: the deployment decisions were already made in Practices Discovery (Q4: keep the GitHub Pages pipeline as is and deploy the Firestore rule by hand before the site goes out) and recorded in team memory. The existing pipeline is `.github/workflows/nextjs.yml`.

## Decisions carried forward

| Topic | Decision | Source |
|---|---|---|
| Deployment strategy | Keep the existing push-to-main GitHub Pages deploy; add no strategy such as blue-green or canary | Practices Discovery Q4 |
| Environment promotion | One environment, no staging | team-practices.md |
| Production approval | None beyond the `github-pages` environment | team-practices.md |
| Firestore rule | Deployed by hand before the site goes out | Practices Discovery Q4 |
| Feature flags | None; the `published` field on each record controls visibility | requirements.md FR2.7, FR6.2 |
