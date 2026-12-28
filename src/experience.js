// Each entry is a stop on the road north of the capital; `id` matches a landmark
// in map/geography.js.
export const EXPERIENCE = [
  {
    id: "ibm",
    kind: "Experience",
    title: "Software Developer Co-op",
    org: "IBM · Markham, ON",
    date: "Feb 2026 – Present",
    stats: [
      ["58%", "of infra repo commits"],
      ["93", "pull requests"],
      ["~27K", "lines"],
      ["3", "OpenShift clusters"],
    ],
    work: [
      {
        name: "GitOps deployment platform",
        text: "Created and maintain the GitOps deployment platform for IBM's internal AI sales-enablement tool: 8 Helm charts and ~1,500 lines of CI/CD across three OpenShift clusters, running change detection, Terraform plan/apply, per-environment diffs, and approval-gated production deploys.",
      },
      {
        name: "PR preview environments",
        text: "Designed and built PR preview environments. Each pull request provisions an isolated namespace, three seeded Postgres databases, scoped Elasticsearch indices, and a TLS-terminated URL, with automated teardown on close. Engineered the cross-instance dispatch (GitHub.com → GitHub Enterprise) so external CI failures surface on the originating PR.",
      },
      {
        name: "Live MongoDB migration",
        text: "Executed a live production MongoDB migration under active traffic via Terraform and the IBM Cloud CLI, coordinating credential regeneration and staging the cutover through lower environments first, with zero data loss.",
      },
      {
        name: "Kubernetes to OpenShift",
        text: "Led the Kubernetes-to-OpenShift migration for the Context Manager and Core Services applications: routes replacing ingress, SecurityContextConstraints, non-root containers, scoped service accounts, and pgbouncer connection pooling in front of managed Postgres.",
      },
      {
        name: "LLM observability and evals",
        text: "Built the LLM observability and evaluation platform: authored MLflow and OpenTelemetry Collector Helm charts with SSO sidecars and API-key gating, instrumented GenAI spans in the Rails application, and shipped a weekly automated eval pipeline publishing results to MLflow.",
      },
      {
        name: "Databases and cluster hardening",
        text: "Own database provisioning and network exposure across a Terraform/Terragrunt estate spanning three environments; hardened clusters with default-deny network policies, private-only endpoints behind VPN, and SOPS-encrypted secrets, and patched a SQL injection vulnerability in a production API endpoint.",
      },
    ],
  },
  {
    id: "brock",
    kind: "Education",
    title: "BSc Computer Science",
    org: "Brock University · St. Catharines, ON",
    date: "2022 – 2027",
  },
];
