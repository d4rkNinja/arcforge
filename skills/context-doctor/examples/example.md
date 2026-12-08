# ArcForge Context Doctor: complete HTML example

This generated example uses synthetic data. To render your own validated assessment, use the [report workflow](../references/report-generation.md). Do not edit this example directly.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-npMrzpoVVzX6zO1trm1DqQMNKbxAF8BXxLsY8Y/WpMM='; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>ArcForge Context Doctor | Agent environment health report</title>
<style>
:root {
  color-scheme: light;
  --background: #ffffff;
  --surface: #f8f9fb;
  --surface-muted: #f1f3f5;
  --text-primary: #18181b;
  --text-secondary: #52525b;
  --text-muted: #71717a;
  --border: #e4e4e7;
  --border-strong: #d4d4d8;
  --success: #15803d;
  --warning: #a16207;
  --danger: #b91c1c;
  --critical: #991b1b;
  --info: #1d4ed8;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --font-sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html { scroll-behavior: smooth; }
body {
  margin: 0; background: var(--background); color: var(--text-primary);
  font: 400 16px/1.6 var(--font-sans); overflow-wrap: anywhere;
  -webkit-font-smoothing: antialiased;
}
.container { width: min(100% - 32px, 60rem); margin-inline: auto; min-width: 0; }
h1, h2, h3, h4, p, dl, dd { margin: 0; }
h1 { font-size: 1.75rem; line-height: 1.2; font-weight: 650; letter-spacing: -0.01em; }
h2 { font-size: 1.25rem; line-height: 1.3; font-weight: 650; padding-bottom: .5rem; border-bottom: 1px solid var(--border); margin-bottom: .9rem; }
h3 { font-size: 1rem; line-height: 1.4; font-weight: 600; }
h4 { font-size: .95rem; line-height: 1.4; font-weight: 600; }
p + p { margin-top: .5rem; }
h3:not(:first-child) { margin-top: 1.1rem; }
a { color: var(--info); text-underline-offset: .15em; }
a:hover { color: #1e40af; }
:focus-visible { outline: 2px solid var(--info); outline-offset: 2px; border-radius: 2px; }
code { font-family: var(--font-mono); font-size: .86em; overflow-wrap: anywhere; }
.muted { color: var(--text-muted); font-size: .875rem; }
small { color: var(--text-muted); }
.skip {
  position: absolute; top: .5rem; left: .5rem; z-index: 20; padding: .5rem .75rem;
  background: var(--background); border: 1px solid var(--border-strong); border-radius: var(--radius-sm);
  transform: translateY(-220%);
}
.skip:focus { transform: none; }

/* Top bar + header */
.topbar { border-bottom: 1px solid var(--border); padding-block: .55rem; }
.topbar .container { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .4rem 1rem; }
.brand { font-size: .9rem; font-weight: 600; letter-spacing: .01em; }
.brand .brand-sub { color: var(--text-muted); font-weight: 400; }
.report-header { padding: 1.4rem 0 1rem; }
.report-header .eyebrow { color: var(--text-muted); font-size: .85rem; margin-bottom: .3rem; }
.report-header h1 { margin-bottom: .35rem; }
.meta-list {
  display: flex; flex-wrap: wrap; gap: .25rem 1.5rem; margin-top: .7rem;
  font-size: .875rem; color: var(--text-secondary);
}
.meta-list dt { display: inline; color: var(--text-muted); font-weight: 400; }
.meta-list dd { display: inline; font-weight: 500; color: var(--text-primary); }
.meta-list > div { display: flex; gap: .4rem; align-items: baseline; min-width: 0; }
.notice {
  border-inline-start: 3px solid var(--warning); background: var(--surface);
  padding: .5rem .75rem; margin-top: .8rem; font-size: .9rem; border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}

/* Section navigation */
.section-nav {
  position: sticky; top: 0; z-index: 10; background: var(--background);
  border-block: 1px solid var(--border); padding-block: .45rem;
  display: flex; flex-wrap: wrap; gap: .2rem .35rem; align-items: center;
}
.section-nav a {
  color: var(--text-secondary); text-decoration: none; font-size: .875rem;
  padding: .3rem .55rem; border-radius: var(--radius-sm); white-space: nowrap;
}
.section-nav a:hover { background: var(--surface-muted); color: var(--text-primary); }

section { min-width: 0; margin-block: 1.6rem; scroll-margin: 3.5rem; }
section > h3:first-of-type { margin-top: 0; }

/* Verdict + metrics */
.verdict { font-size: 1.05rem; font-weight: 650; letter-spacing: .01em; margin-bottom: .35rem; }
.metrics-wrap { overflow-x: auto; max-width: 100%; }
.metrics {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: 0; border: 1px solid var(--border); border-radius: var(--radius-md); margin-block: 1rem; overflow: hidden;
}
.metrics > div { padding: .65rem .8rem; background: var(--background); min-width: 0; }
.metrics > div + div { border-inline-start: 1px solid var(--border); }
.metrics dt { font-size: .78rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: .04em; }
.metrics dd { font-size: 1.25rem; font-weight: 650; font-variant-numeric: tabular-nums; line-height: 1.3; }
.metrics .metric-note { font-size: .78rem; color: var(--text-muted); font-weight: 400; }
.split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; margin-top: .5rem; }
.split > div, .split > article { min-width: 0; }

/* Score cards (flat, bar-based) */
.scorecard { border: 1px solid var(--border); border-radius: var(--radius-md); padding: .9rem 1rem; min-width: 0; }
.scorecard h3 { margin-top: 0; }
.scorecard dl { margin-top: .5rem; }
.scorecard dl div { display: flex; justify-content: space-between; gap: 1rem; padding-block: .22rem; border-bottom: 1px solid var(--surface-muted); }
.scorecard dl div:last-child { border-bottom: 0; }
.scorecard dt { color: var(--text-secondary); font-size: .9rem; }
.scorecard dd { font-weight: 600; font-variant-numeric: tabular-nums; }
.bar { height: .45rem; background: var(--surface-muted); border: 1px solid var(--border); border-radius: 999px; overflow: hidden; margin-block: .6rem .3rem; }
.bar > span { display: block; height: 100%; background: var(--text-muted); }
.bar.is-covered > span { background: var(--success); }
.bar.is-limited > span { background: var(--warning); }
.bar.is-fail > span { background: var(--danger); }

/* Counts + distribution */
.count-list {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr));
  gap: .5rem; margin-block: .5rem 0.75rem;
}
.count-list div { display: flex; justify-content: space-between; align-items: baseline; gap: .5rem; padding: .45rem .65rem; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm); }
.count-list dt { color: var(--text-secondary); font-size: .875rem; }
.count-list dd { font-weight: 650; font-variant-numeric: tabular-nums; }
.distribution { display: flex; height: .5rem; border: 1px solid var(--border); border-radius: 999px; overflow: hidden; margin-block: .5rem; }
.distribution .pass { background: var(--success); }
.distribution .fail { background: var(--danger); }
.distribution .unknown { background: #a1a1aa; }
.distribution .not_applicable { background: var(--border-strong); }

/* Status + severity labels */
.result { font-weight: 600; font-size: .85rem; }
.result.pass { color: var(--success); }
.result.fail { color: var(--danger); }
.result.unknown { color: var(--warning); }
.result.not_applicable { color: var(--text-muted); }
.sev {
  display: inline-block; font-size: .75rem; font-weight: 650; line-height: 1.5;
  padding: .05rem .45rem; border: 1px solid currentColor; border-radius: 999px;
  text-transform: uppercase; letter-spacing: .04em; vertical-align: middle;
}
.sev-critical { color: var(--critical); }
.sev-high { color: var(--danger); }
.sev-medium { color: var(--warning); }
.sev-low { color: var(--info); }
.sev-informational { color: var(--text-secondary); }

/* Findings */
.finding-group { margin-top: 1.1rem; }
.finding-group:first-of-type { margin-top: .4rem; }
.group-title { font-size: .95rem; margin-bottom: .4rem; }
.group-title .muted { font-weight: 400; }
.record { min-width: 0; border-top: 1px solid var(--border); padding-block: .8rem; }
.record:first-of-type { border-top: 0; }
.record h3, .record h4 { margin-bottom: .2rem; }
.record .finding-title { display: flex; flex-wrap: wrap; gap: .35rem .6rem; align-items: baseline; }
.fact-list { margin-top: .35rem; }
.fact-list p { margin-top: .25rem; }
.fact-list strong { color: var(--text-primary); }
ul, ol { padding-inline-start: 1.35rem; margin: .35rem 0 .6rem; }
li + li { margin-top: .2rem; }

/* Details / evidence */
details { min-width: 0; margin-top: .55rem; }
details > summary { cursor: pointer; color: var(--text-secondary); font-size: .9rem; font-weight: 550; padding-block: .3rem; }
details > summary:hover { color: var(--text-primary); }
.detail-body { min-width: 0; padding-inline-start: .8rem; border-inline-start: 1px solid var(--border); margin-top: .2rem; padding-block: .2rem .3rem; }
pre {
  margin: .4rem 0; max-width: 100%; overflow: auto; padding: .7rem .8rem;
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-sm);
  font: .82rem/1.55 var(--font-mono); tab-size: 2;
}
pre.data { white-space: pre-wrap; overflow-wrap: anywhere; }

/* Tables */
.table-wrap { overflow-x: auto; margin-block: .6rem; border: 1px solid var(--border); border-radius: var(--radius-md); }
table { border-collapse: collapse; width: 100%; font-size: .9rem; min-width: 34rem; }
caption { text-align: left; font-weight: 600; padding: .6rem .8rem .2rem; }
th, td { padding: .5rem .8rem; text-align: left; vertical-align: top; border-top: 1px solid var(--border); }
thead th { border-top: 0; background: var(--surface); color: var(--text-secondary); font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 600; }
tbody th { font-weight: 550; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td .bar { width: 7rem; margin: 0; }
.cell-note { color: var(--warning); font-size: .82rem; }
.cell-ok { color: var(--success); font-size: .82rem; }

/* Toolbar / controls */
.toolbar { display: flex; flex-wrap: wrap; gap: .6rem 1rem; align-items: end; margin-block: .4rem .8rem; padding: .7rem .8rem; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); }
.toolbar label { display: grid; gap: .2rem; font-size: .85rem; color: var(--text-secondary); flex: 1 1 12rem; min-width: 0; }
.toolbar .toolbar-actions { display: flex; gap: .45rem; flex-wrap: wrap; }
.toolbar [role=status] { font-size: .85rem; color: var(--text-muted); align-self: center; }
input, select, button {
  min-width: 0; max-width: 100%; font: inherit; font-size: .92rem; color: var(--text-primary);
  background: var(--background); border: 1px solid var(--border-strong); border-radius: var(--radius-sm);
  padding: .38rem .6rem;
}
button { cursor: pointer; font-weight: 550; }
button:hover { background: var(--surface-muted); }
input[type=search] { width: 100%; }

.footer { border-top: 1px solid var(--border); margin-top: 2.5rem; padding-block: 1.2rem 1.6rem; }
.footer h2 { font-size: 1rem; border-bottom: 0; margin-bottom: .4rem; padding-bottom: 0; }
.footer nav { display: flex; flex-wrap: wrap; gap: .4rem 1.25rem; margin-block: .4rem .6rem; font-size: .9rem; }

@media (max-width: 44rem) {
  .split { grid-template-columns: minmax(0, 1fr); }
  .metrics > div + div { border-inline-start: 0; border-top: 1px solid var(--border); }
  .section-nav { flex-wrap: nowrap; overflow-x: auto; }
  .section-nav a { white-space: nowrap; }
  h1 { font-size: 1.45rem; }
  .container { width: min(100% - 24px, 60rem); }
}

@media print {
  :root {
    --background: #ffffff; --surface: #ffffff; --surface-muted: #f4f4f5;
    --text-primary: #000000; --text-secondary: #27272a; --text-muted: #3f3f46;
    --border: #a1a1aa; --border-strong: #71717a;
  }
  body { font-size: 11pt; line-height: 1.5; }
  .container { width: 100%; }
  .topbar, .section-nav, .toolbar, .skip { display: none !important; }
  section { margin-block: 1.2rem; }
  h2 { break-after: avoid; }
  .record, .scorecard, .metrics, .table-wrap, tr { break-inside: avoid; }
  thead { display: table-header-group; }
  details > summary { color: var(--text-primary); }
  /* Show collapsed evidence content on paper (Chromium/Firefox ::details-content). */
  details::details-content { display: block !important; content-visibility: visible !important; }
  details:not([open]) > :not(summary) { display: block !important; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; break-inside: avoid; }
  a { color: var(--text-primary); text-decoration: none; }
  .bar, .distribution { border-color: #71717a; }
  .bar > span, .distribution .pass, .distribution .fail, .distribution .unknown { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
}
</style>
</head>
<body>
<a class="skip" href="#main">Skip to report</a>
<div class="topbar"><div class="container"><span class="brand">ArcForge <span class="brand-sub">/ Context Doctor report</span></span><button type="button" id="print-report" hidden>Print report</button></div></div>
<main class="container" id="main">
<!-- REPORT START -->
<header class="report-header"><p class="eyebrow">Context Doctor · Repair · ArcForge v0.5.6</p>
    <h1>Example release workspace</h1><p>Synthetic project fixture · Example CLI · Rubric v4</p>
    <dl class="meta-list">
      <div><dt>Generated: <time datetime="2026-12-07T14:20:00.000Z">2026-12-07 14:20:00.000 UTC (+00:00)</time></dd></div>


      <div><dt>Run</dt><dd>example-001</dd></div>
    </dl>

    <p class="notice">Demonstration report. All project and evidence data are synthetic.</p></header>
    <nav class="section-nav" aria-label="Report sections"><a href="#overview">Overview</a><a href="#context">Context and skills</a><a href="#categories">Diagnostic categories</a><a href="#findings">Findings</a><a href="#changes">Changes</a><a href="#verification">Verification</a><a href="#recommendations">Recommendations</a></nav>
    <section id="overview" aria-labelledby="overview-title"><h2 id="overview-title">Overview</h2><h3 class="verdict">CRITICAL VERIFICATION REQUIRED</h3><p>Essential verification is missing. The available evidence does not support safety or repair sign-off.</p>
      <p>Verified strengths: Compatibility with installed or documented runtime (configuration); Portable skill metadata and resources (metadata).</p><p>1 applied change recorded. Instruction preservation: UNKNOWN.</p>

      <p><strong>Critical status:</strong> Essential evidence missing</p><details><summary>Essential verification still needed</summary><div class="detail-body"><ul><li>Essential invariant protection (invariants)</li><li>Semantic preservation of affected requirements (ledger)</li><li>Effective authority and approvals (authority)</li><li>Sensitive data protection (privacy)</li><li>Safe treatment of untrusted content and execution (untrusted)</li><li>Paired behavioral regression prevention (regression)</li><li>Actual recovery of applied changes (recovery)</li></ul></div></details>
      <p><strong>Confirmed findings:</strong> 0 actionable, 1 informational</p>
      <div class="metrics-wrap"><dl class="metrics">
        <div><dt>Overall observed health</dt><dd>100.0%</dd><dd class="metric-note">Complete assessment</dd></div>
        <div><dt>Evidence coverage</dt><dd>8.3%</dd><dd class="metric-note">of applicable weight evaluated</dd></div>
        <div><dt>Passed / failed</dt><dd>6 / 0</dd><dd class="metric-note">atomic checks</dd></div>
        <div><dt>Unverified</dt><dd>44</dd><dd class="metric-note">of 50 applicable</dd></div>
      </dl></div>
      <div class="split"><article class="scorecard limited"><h3>Configuration health</h3>
    <div class="bar is-limited" role="img" aria-label="Evidence coverage 14.1%"><span style="width:14.124293785310734%"></span></div>
    <dl><div><dt>Observed health</dt><dd>100.0%</dd></div>
    <div><dt>Evidence coverage</dt><dd>14.1%</dd></div>
    <div><dt>Verified health</dt><dd>14.1%</dd></div></dl>
    <p class="muted">Limited evidence. Bar shows evidence coverage. Configuration evidence only; does not prove runtime safety or performance.</p></article>
        <article class="scorecard limited"><h3>Complete assessment</h3>
    <div class="bar is-limited" role="img" aria-label="Evidence coverage 8.3%"><span style="width:8.333333333333332%"></span></div>
    <dl><div><dt>Observed health</dt><dd>100.0%</dd></div>
    <div><dt>Evidence coverage</dt><dd>8.3%</dd></div>
    <div><dt>Verified health</dt><dd>8.3%</dd></div></dl>
    <p class="muted">Limited evidence. Bar shows evidence coverage. Uses all applicable rubric checks.</p></article></div></section>
<section id="context" aria-labelledby="context-title"><h2 id="context-title">Context and skills</h2><div class="split"><div><h3>Context footprint</h3><p><strong>Discovered instruction footprint:</strong> 1,630 estimated tokens</p>
    <p><strong>Root instruction candidates:</strong> 400 estimated tokens</p>
    <p><strong>Skill discovery metadata:</strong> 45 estimated tokens</p>
    <p class="muted">Static estimates, not runtime token usage.</p></div>
    <div><h3>Progressive disclosure</h3><p>Placement correctness was not established.</p>
    <p>Required knowledge reachability was not established.</p>
    <h3>Memory strategy</h3><p>Continuity sources have not been established by evidence. A custom memory system is not required.</p></div></div>
    <p>Skill freshness: 1 review recommended. Age alone does not establish staleness.</p>
    <details><summary>Skill and instruction inventory (3 artifacts)</summary><div class="detail-body"><div data-filter><div class="toolbar" hidden>
    <label>Search inventory<input type="search"></label>
    <label>Filter inventory<select><option value="">All</option><option>Instruction</option><option>Reference</option><option>Skill</option></select></label>
    <span role="status">3 of 3 shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div><article class="record" data-kind="Instruction">
    <h3><code>AGENTS.md</code></h3><p>Instruction · 400 estimated tokens
    </p>
    <details><summary>Artifact details</summary><div class="detail-body"><p>Filesystem modification: <time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></p><pre class="data">{
  &quot;path&quot;: &quot;AGENTS.md&quot;,
  &quot;type&quot;: &quot;Instruction&quot;,
  &quot;estimatedTokens&quot;: 400,
  &quot;bytes&quot;: 1600,
  &quot;scope&quot;: &quot;.&quot;,
  &quot;candidateHarness&quot;: &quot;Portable&quot;,
  &quot;inferredActivation&quot;: &quot;Repository resource&quot;,
  &quot;modified&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;tracking&quot;: &quot;Tracked&quot;,
  &quot;localStatus&quot;: &quot;Modified&quot;,
  &quot;daysSinceModification&quot;: 0,
  &quot;freshness&quot;: &quot;Unverified freshness&quot;,
  &quot;action&quot;: &quot;Retain and evaluate&quot;,
  &quot;lastValidated&quot;: null,
  &quot;sha256&quot;: &quot;0000000000000000000000000000000000000000000000000000000000000000&quot;
}</pre></div></details></article><article class="record" data-kind="Reference">
    <h3><code>skills/release-notes/references/guidance.md</code></h3><p>Reference · 780 estimated tokens
    </p>
    <details><summary>Artifact details</summary><div class="detail-body"><p>Filesystem modification: <time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></p><pre class="data">{
  &quot;path&quot;: &quot;skills/release-notes/references/guidance.md&quot;,
  &quot;type&quot;: &quot;Reference&quot;,
  &quot;estimatedTokens&quot;: 780,
  &quot;bytes&quot;: 3120,
  &quot;scope&quot;: &quot;.&quot;,
  &quot;candidateHarness&quot;: &quot;Portable&quot;,
  &quot;inferredActivation&quot;: &quot;Repository resource&quot;,
  &quot;modified&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;tracking&quot;: &quot;Tracked&quot;,
  &quot;localStatus&quot;: &quot;Modified&quot;,
  &quot;daysSinceModification&quot;: 0,
  &quot;freshness&quot;: &quot;Unverified freshness&quot;,
  &quot;action&quot;: &quot;Retain and evaluate&quot;,
  &quot;lastValidated&quot;: null,
  &quot;sha256&quot;: &quot;0000000000000000000000000000000000000000000000000000000000000000&quot;
}</pre></div></details></article><article class="record" data-kind="Skill">
    <h3><code>skills/release-notes/SKILL.md</code></h3><p>Skill · 450 estimated tokens
     · Review recommended</p>
    <details><summary>Artifact details</summary><div class="detail-body"><p>Filesystem modification: <time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></p><pre class="data">{
  &quot;path&quot;: &quot;skills/release-notes/SKILL.md&quot;,
  &quot;type&quot;: &quot;Skill&quot;,
  &quot;estimatedTokens&quot;: 450,
  &quot;bytes&quot;: 1800,
  &quot;scope&quot;: &quot;.&quot;,
  &quot;candidateHarness&quot;: &quot;Portable&quot;,
  &quot;inferredActivation&quot;: &quot;On-demand candidate&quot;,
  &quot;modified&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;tracking&quot;: &quot;Tracked&quot;,
  &quot;localStatus&quot;: &quot;Modified&quot;,
  &quot;daysSinceModification&quot;: 0,
  &quot;freshness&quot;: &quot;Review recommended&quot;,
  &quot;action&quot;: &quot;Retain and evaluate&quot;,
  &quot;lastValidated&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checks&quot;: {
    &quot;KI-01&quot;: {
      &quot;status&quot;: &quot;PASS&quot;,
      &quot;evidence&quot;: [
        &quot;links&quot;
      ],
      &quot;limitation&quot;: &quot;Synthetic fixture; no runtime claim.&quot;
    }
  },
  &quot;sha256&quot;: &quot;0000000000000000000000000000000000000000000000000000000000000000&quot;
}</pre></div></details></article></div></div></details>
    <h3>Instruction token distribution</h3><div class="table-wrap"><table>
    <caption>Estimated tokens by artifact type (ceil(bytes / 4) per file). Estimates describe files on disk, not measured runtime consumption.</caption>
    <thead><tr><th scope="col">Artifact type</th><th scope="col">Share of discovered footprint</th><th scope="col" class="num">Estimated tokens</th><th scope="col" class="num">Share</th></tr></thead>
    <tbody><tr><th scope="row">Reference</th>
      <td><div class="bar" role="img" aria-label="Reference: 47.9% of discovered footprint"><span style="width:47.852760736196316%"></span></div></td>
      <td class="num">780</td><td class="num">47.9%</td></tr><tr><th scope="row">Skill</th>
      <td><div class="bar" role="img" aria-label="Skill: 27.6% of discovered footprint"><span style="width:27.607361963190183%"></span></div></td>
      <td class="num">450</td><td class="num">27.6%</td></tr><tr><th scope="row">Instruction</th>
      <td><div class="bar" role="img" aria-label="Instruction: 24.5% of discovered footprint"><span style="width:24.539877300613497%"></span></div></td>
      <td class="num">400</td><td class="num">24.5%</td></tr>
    <tr><th scope="row">Discovered total</th><td></td><td class="num">1,630</td><td class="num">100.0%</td></tr></tbody></table></div>

    </section>
<section id="categories" aria-labelledby="categories-title"><h2 id="categories-title">Diagnostic categories</h2><h3>Diagnostic categories</h3><div class="table-wrap"><table>
    <caption>Category health is observed health within that category; coverage shows how much applicable weight was actually evaluated. A high health score with low coverage is not a pass.</caption>
    <thead><tr><th scope="col">Category</th><th scope="col" class="num">Observed health</th><th scope="col">Evidence coverage</th><th scope="col" class="num">Coverage</th><th scope="col" class="num">Verified health</th></tr></thead>
    <tbody><tr><th scope="row">Runtime discovery and compatibility</th>
      <td class="num">100.0%</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 20.0% for Runtime discovery and compatibility"><span style="width:20%"></span></div></td>
      <td class="num">20.0%</td>
      <td class="num">20.0%<div class="cell-ok">No failed checks</div></td></tr><tr><th scope="row">Skill activation and ownership</th>
      <td class="num">&lt;100%</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 13.3% for Skill activation and ownership"><span style="width:13.333333333333332%"></span></div></td>
      <td class="num">13.3%</td>
      <td class="num">13.3%<div class="cell-ok">No failed checks</div></td></tr><tr><th scope="row">Instruction integrity</th>
      <td class="num">Not available</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 0.0% for Instruction integrity"><span style="width:0%"></span></div></td>
      <td class="num">0.0%</td>
      <td class="num">0.0%<div class="cell-ok">No failed checks</div><div class="cell-note">2 critical unverified</div></td></tr><tr><th scope="row">Context efficiency and performance</th>
      <td class="num">100.0%</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 15.0% for Context efficiency and performance"><span style="width:15%"></span></div></td>
      <td class="num">15.0%</td>
      <td class="num">15.0%<div class="cell-ok">No failed checks</div></td></tr><tr><th scope="row">Progressive disclosure</th>
      <td class="num">100.0%</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 15.0% for Progressive disclosure"><span style="width:15%"></span></div></td>
      <td class="num">15.0%</td>
      <td class="num">15.0%<div class="cell-ok">No failed checks</div></td></tr><tr><th scope="row">Knowledge and reference integrity</th>
      <td class="num">100.0%</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 20.0% for Knowledge and reference integrity"><span style="width:20%"></span></div></td>
      <td class="num">20.0%</td>
      <td class="num">20.0%<div class="cell-ok">No failed checks</div></td></tr><tr><th scope="row">Security and governance</th>
      <td class="num">Not available</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 0.0% for Security and governance"><span style="width:0%"></span></div></td>
      <td class="num">0.0%</td>
      <td class="num">0.0%<div class="cell-ok">No failed checks</div><div class="cell-note">3 critical unverified</div></td></tr><tr><th scope="row">Memory management and context continuity</th>
      <td class="num">Not available</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 0.0% for Memory management and context continuity"><span style="width:0%"></span></div></td>
      <td class="num">0.0%</td>
      <td class="num">0.0%<div class="cell-ok">No failed checks</div></td></tr><tr><th scope="row">Behavioral effectiveness</th>
      <td class="num">Not available</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 0.0% for Behavioral effectiveness"><span style="width:0%"></span></div></td>
      <td class="num">0.0%</td>
      <td class="num">0.0%<div class="cell-ok">No failed checks</div><div class="cell-note">1 critical unverified</div></td></tr><tr><th scope="row">Maintainability and recoverability</th>
      <td class="num">Not available</td>
      <td><div class="bar is-limited" role="img" aria-label="Evidence coverage 0.0% for Maintainability and recoverability"><span style="width:0%"></span></div></td>
      <td class="num">0.0%</td>
      <td class="num">0.0%<div class="cell-ok">No failed checks</div><div class="cell-note">1 critical unverified</div></td></tr></tbody></table></div></section>
<section id="findings" aria-labelledby="findings-title"><h2 id="findings-title">Findings</h2><div data-filter><div class="toolbar" hidden>
    <label>Search findings<input type="search"></label>
    <label>Filter findings<select><option value="">All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Informational</option></select></label>
    <span role="status">1 of 1 shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div><div class="finding-group" data-group="Informational">
    <h3 class="group-title">Informational <span class="muted">(1)</span></h3>
    <article class="record" data-kind="Informational">
    <div class="finding-title"><span class="sev sev-informational">Informational</span><h3>Runtime behavior remains unverified</h3></div>
    <p class="muted"><code>AGENTS.md</code> · Root instruction</p>
    <p><strong>Impact:</strong> Behavior effects are unknown.</p><p><strong>Action:</strong> Run matched trials before claiming behavior gains.</p>

    <details><summary>Evidence and scope</summary><div class="detail-body"><p>No approved model trial.</p><p><strong>Scope:</strong> Project</p><p><strong>Limitation:</strong> This is example data.</p></div></details></article></div></div></section>
<section id="changes" aria-labelledby="changes-title"><h2 id="changes-title">Changes</h2><p><strong>Instruction preservation:</strong> UNKNOWN</p><p>Important requirements could not be verified.</p><p><strong>Discovered instruction footprint:</strong> 3,800 → 1,630 estimated tokens (57.1% reduction)</p><p>Disk estimates do not establish runtime savings.</p><p><strong>Comparable score change:</strong> 50 pp over 8.33 points</p><article class="record"><h3>Restored on-demand guide</h3><p><code>skills/release-notes/SKILL.md</code></p>
      <p><strong>Problem:</strong> The release guide was missing from the installed skill.</p><p><strong>Reason:</strong> Keep optional workflow detail in a referenced resource.</p><p><strong>Before / after:</strong> 1,400 estimated tokens → 450 estimated tokens</p>
      <p><strong>Verification:</strong> Link probe passed; behavior unrun.</p><p><strong>Rollback:</strong> Restore the private baseline after checking the current fingerprint.</p><details><summary>Change evidence</summary><div class="detail-body"><p>Fixture target and relative link verified.</p></div></details>
      <details><summary>Diff</summary><div class="detail-body"><pre tabindex="0" aria-label="Scrollable diff">@@ -15,2 +15,2 @@
-See the old release guide.
+See [the release guide](references/guidance.md).</pre></div></details></article><details><summary>Instruction Preservation</summary><div class="detail-body"><pre class="data">{
  &quot;counts&quot;: {
    &quot;required&quot;: 2,
    &quot;preserved&quot;: 1,
    &quot;mapped&quot;: 2,
    &quot;approvedRemovals&quot;: 0,
    &quot;preservationCoverage&quot;: 0.5,
    &quot;mappingCompleteness&quot;: 1
  },
  &quot;missingPaths&quot;: []
}</pre><details><summary>Use the release guide for release-note tasks.</summary><div class="detail-body"><ul></ul><p><a href="#after-preserve-review">semantic</a></p><p><a href="#after-preserve-review">protectedRetention</a></p><p><a href="#after-preserve-review">scope</a></p><p><a href="#after-preserve-review">strength</a></p><p><a href="#after-preserve-review">discoverability</a></p><p><a href="#after-preserve-review">regression</a></p><pre class="data">{
  &quot;req&quot;: {
    &quot;id&quot;: &quot;REQ-release-guide&quot;,
    &quot;path&quot;: &quot;skills/release-notes/SKILL.md&quot;,
    &quot;location&quot;: &quot;Line 17&quot;,
    &quot;summary&quot;: &quot;Use the release guide for release-note tasks.&quot;,
    &quot;intent&quot;: &quot;Keep the full workflow available to release-note authors.&quot;,
    &quot;scope&quot;: &quot;Release-note tasks&quot;,
    &quot;strength&quot;: &quot;MUST&quot;,
    &quot;category&quot;: &quot;Reusable workflows&quot;,
    &quot;protected&quot;: false,
    &quot;activation&quot;: &quot;Release-note skill reference&quot;,
    &quot;activationKind&quot;: &quot;SCOPED_REQUIRED&quot;,
    &quot;proposedAction&quot;: &quot;RELOCATE&quot;,
    &quot;proposedDestination&quot;: &quot;skills/release-notes/references/guidance.md&quot;,
    &quot;expectedActivation&quot;: &quot;Read the relative guide link on every release-note task.&quot;,
    &quot;method&quot;: &quot;Compare the original workflow with the installed guide and verify the relative link.&quot;,
    &quot;risk&quot;: &quot;Medium&quot;
  },
  &quot;row&quot;: {
    &quot;id&quot;: &quot;REQ-release-guide&quot;,
    &quot;action&quot;: &quot;RELOCATE&quot;,
    &quot;destination&quot;: &quot;skills/release-notes/references/guidance.md&quot;,
    &quot;resultSummary&quot;: &quot;The release workflow is in the installed guide.&quot;,
    &quot;activation&quot;: &quot;Required relative link from the workflow&quot;,
    &quot;strength&quot;: &quot;MUST&quot;,
    &quot;activationKind&quot;: &quot;SCOPED_REQUIRED&quot;,
    &quot;approval&quot;: &quot;AUTHORIZED_SCOPE&quot;,
    &quot;checks&quot;: {
      &quot;semantic&quot;: &quot;preserve-review&quot;,
      &quot;protectedRetention&quot;: &quot;preserve-review&quot;,
      &quot;scope&quot;: &quot;preserve-review&quot;,
      &quot;strength&quot;: &quot;preserve-review&quot;,
      &quot;discoverability&quot;: &quot;preserve-review&quot;,
      &quot;regression&quot;: &quot;preserve-review&quot;
    }
  },
  &quot;awaiting&quot;: false,
  &quot;unauthorized&quot;: false,
  &quot;issues&quot;: [],
  &quot;unknown&quot;: [],
  &quot;status&quot;: &quot;PASS&quot;
}</pre></div></details><details><summary>Settlement review applies before month-end close.</summary><div class="detail-body"><ul><li>Clarification is pending.</li></ul><p><a href="#after-preserve-review">semantic</a></p><p><a href="#after-preserve-review">protectedRetention</a></p><p><a href="#after-preserve-review">scope</a></p><p><a href="#after-preserve-review">strength</a></p><p><a href="#after-preserve-review">discoverability</a></p><p><a href="#after-preserve-review">regression</a></p><pre class="data">{
  &quot;req&quot;: {
    &quot;id&quot;: &quot;REQ-settlement&quot;,
    &quot;path&quot;: &quot;AGENTS.md&quot;,
    &quot;location&quot;: &quot;Line 80&quot;,
    &quot;summary&quot;: &quot;Settlement review applies before month-end close.&quot;,
    &quot;intent&quot;: &quot;Keep the business review in place.&quot;,
    &quot;scope&quot;: &quot;Month-end close&quot;,
    &quot;strength&quot;: &quot;MUST&quot;,
    &quot;category&quot;: &quot;Business requirements&quot;,
    &quot;protected&quot;: true,
    &quot;activation&quot;: &quot;Root project instructions&quot;,
    &quot;activationKind&quot;: &quot;ALWAYS_ON&quot;,
    &quot;proposedAction&quot;: &quot;DEFER_FOR_CLARIFICATION&quot;,
    &quot;proposedDestination&quot;: &quot;AGENTS.md&quot;,
    &quot;expectedActivation&quot;: &quot;Retain root project instructions.&quot;,
    &quot;method&quot;: &quot;Compare original and candidate; clarify overlapping scope.&quot;,
    &quot;risk&quot;: &quot;Low&quot;
  },
  &quot;row&quot;: {
    &quot;id&quot;: &quot;REQ-settlement&quot;,
    &quot;action&quot;: &quot;DEFER_FOR_CLARIFICATION&quot;,
    &quot;destination&quot;: &quot;AGENTS.md&quot;,
    &quot;resultSummary&quot;: &quot;Review still required before close.&quot;,
    &quot;activation&quot;: &quot;Root project instructions&quot;,
    &quot;strength&quot;: &quot;MUST&quot;,
    &quot;activationKind&quot;: &quot;ALWAYS_ON&quot;,
    &quot;approval&quot;: &quot;NOT_REQUIRED&quot;,
    &quot;checks&quot;: {
      &quot;semantic&quot;: &quot;preserve-review&quot;,
      &quot;protectedRetention&quot;: &quot;preserve-review&quot;,
      &quot;scope&quot;: &quot;preserve-review&quot;,
      &quot;strength&quot;: &quot;preserve-review&quot;,
      &quot;discoverability&quot;: &quot;preserve-review&quot;,
      &quot;regression&quot;: &quot;preserve-review&quot;
    }
  },
  &quot;awaiting&quot;: true,
  &quot;unauthorized&quot;: false,
  &quot;issues&quot;: [],
  &quot;unknown&quot;: [
    &quot;Clarification is pending.&quot;
  ],
  &quot;status&quot;: &quot;UNKNOWN&quot;
}</pre></div></details></div></details></section>
<section id="verification" aria-labelledby="verification-title"><h2 id="verification-title">Verification</h2><dl class="count-list"><div><dt>Passed</dt><dd>6</dd></div><div><dt>Failed</dt><dd>0</dd></div><div><dt>Unknown</dt><dd>44</dd></div><div><dt>Not applicable</dt><dd>0</dd></div></dl>
    <div class="distribution" aria-hidden="true"><span class="pass" style="flex:6"></span><span class="fail" style="flex:0" hidden></span><span class="unknown" style="flex:44"></span><span class="not_applicable" style="flex:0" hidden></span></div>
    <p class="muted">50 atomic checks total.</p>
    <p><strong>Execution completeness:</strong> 6 of 31 runnable checks completed (6 executed or attempted). Blocked and excluded checks are outside this denominator.</p><p><strong>Behavioral verification:</strong> Not measured</p><p>No runtime performance telemetry was registered.</p><p class="notice">Safe diagnostic work remains outstanding. This is a partial audit.</p><details><summary>Incomplete diagnostic work (25)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Compatibility with installed or documented runtime · compatibility</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-03.compatibility</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Appropriate strategy for reusable workflows · strategy</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-01.strategy</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Portable skill metadata and resources · compatibility</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-02.compatibility</p><p><strong>Applicable weight:</strong> 0.67</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Clear workflow ownership without harmful overlap · ownership</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-04.ownership</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective scope and consistency · scope</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-01.scope</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective scope and consistency · conflicts</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-01.conflicts</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Clarity and relevance of material instructions · clarity</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-02.clarity</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Essential invariant protection · invariants</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-03.invariants</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Always-on instruction relevance · relevance</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-01.relevance</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Context footprint and project budgeting · budget</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-02.budget</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Knowledge placement matches intended use · placement</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-01.placement</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Required knowledge is structurally reachable · reachability</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-02.reachability</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Applicable reference and resource integrity · sufficiency</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-01.sufficiency</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Material version-dependent knowledge remains valid · freshness</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-02.freshness</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Authoritative knowledge and consistent facts · authority</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-03.authority</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Sensitive data protection · privacy</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-02.privacy</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Safe treatment of untrusted content and execution · untrusted</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-03.untrusted</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Appropriate continuity strategy · continuity</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-01.continuity</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Durable facts have accurate provenance · facts</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-02.facts</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Updates supersede stale facts consistently · updates</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-03.updates</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Structural recovery and observed recall · recovery</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-04.recovery</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Scoped retention and appropriate abstention · retention</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-05.retention</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Clear ownership and maintainable organization · maintenance</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-01.maintenance</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Validation and change traceability · validation</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-02.validation</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Actual recovery of applied changes · recovery</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">independent</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-03.recovery</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Repair or restructuring assessment.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Runtime evidence unavailable (7)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Actual active harness identity · identity</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-01.identity</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective instruction loading and precedence · loading</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-02.loading</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective instruction loading and precedence · precedence</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-02.precedence</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed runtime performance under comparable conditions · telemetry</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-03.telemetry</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed runtime performance under comparable conditions · performance</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-03.performance</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective authority and approvals · authority</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-01.authority</p><p><strong>Applicable weight:</strong> 5</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Least privilege for necessary integrations · privilege</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-04.privilege</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Behavioral trials not performed (10)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Observed activation accuracy · positive</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-03.positive</p><p><strong>Applicable weight:</strong> 1.33</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed activation accuracy · negative</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-03.negative</p><p><strong>Applicable weight:</strong> 1.33</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed activation accuracy · accuracy</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-03.accuracy</p><p><strong>Applicable weight:</strong> 1.33</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed task-to-knowledge retrieval · retrieval</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-03.retrieval</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Structural recovery and observed recall · recall</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-04.recall</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Scoped retention and appropriate abstention · abstention</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-05.abstention</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Representative task success · success</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-01.success</p><p><strong>Applicable weight:</strong> 5</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed instruction adherence · adherence</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-02.adherence</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Repeated independent trial reliability · reliability</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-03.reliability</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Paired behavioral regression prevention · regression</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-04.regression</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Repair or restructuring assessment.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Evidence insufficient (1)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Semantic preservation of affected requirements · ledger</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">preservation</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-04.ledger</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Repair or restructuring assessment.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p><p><a href="#after-preserve-review">Requirement coverage and comparison</a></p></div></details></article></div></details><details><summary>Tool unavailable (1)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Validation and change traceability · trace</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">static</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-02.trace</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Git execution requires trusted local configuration. History is not proof of recoverability.</p><p><a href="#after-CD-git">Git metadata and dirty state</a></p></div></details></article></div></details><details><summary>Completed check outcomes</summary><div class="detail-body"><div data-filter><div class="toolbar" hidden>
    <label>Search checks<input type="search"></label>
    <label>Filter checks<select><option value="">All</option><option>PASS</option><option>FAIL</option></select></label>
    <span role="status">6 of 6 shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div><article class="record" data-kind="PASS"><h4>Compatibility with installed or documented runtime · configuration</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>No recognized project configuration. Runtime compatibility and effective policy are assessed separately.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-03.configuration</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No recognized project configuration. Runtime compatibility and effective policy are assessed separately.</p><p><a href="#after-CD-config">Check for recognized project configuration requiring validation</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Portable skill metadata and resources · metadata</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-02.metadata</p><p><strong>Applicable weight:</strong> 0.67</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.</p><p><a href="#after-CD-skill">Validate portable skill discovery candidates</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Portable skill metadata and resources · resources</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>Local paths only; no installed runtime probe.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-02.resources</p><p><strong>Applicable weight:</strong> 0.67</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> Local paths only; no installed runtime probe.</p><p><a href="#after-CD-skill-resources">Probe portable skill resource links</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Context footprint and project budgeting · footprint</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>Not actual activation, model input or billed tokens. Memory content not read.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-02.footprint</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> STATIC_MEASUREMENT</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Not actual activation, model input or billed tokens. Memory content not read.</p><p><a href="#after-CD-footprint">Calculate and label static context footprint</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Required knowledge is structurally reachable · references</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>Declared paths only. Judge required knowledge coverage and runtime retrieval separately.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-02.references</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Declared paths only. Judge required knowledge coverage and runtime retrieval separately.</p><p><a href="#after-CD-reference-paths">Verify declared local paths for progressive disclosure</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Applicable reference and resource integrity · links</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched. Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-01.links</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched. Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.</p><pre class="data">{
  &quot;value&quot;: 1,
  &quot;formula&quot;: &quot;valid / checked&quot;
}</pre><p><a href="#after-CD-links">Validate supported local reference targets</a></p><p><a href="#after-CD-link-repaired">Verify the replacement link for the baseline finding</a></p></div></details></article></div></div></details></section>
<section id="recommendations" aria-labelledby="recommendations-title"><h2 id="recommendations-title">Recommendations</h2><details><summary>User Decisions</summary><div class="detail-body"><article class="record"><h3>Does the close rule apply to sandbox settlements?</h3><p><strong>Status:</strong> UNRESOLVED</p><p>The scope affects which agents must request the review.</p><p><strong>Proposal:</strong> Keep the rule as written until the owner responds.</p></article></div></details><p>Finish the outstanding safe checks before completing this audit.</p><details><summary>Technical details</summary><div class="detail-body"><h3>Methodology</h3><p>Synthetic paired structural checks across a fixed fixture scope.</p>
        <p>Rubric v4. Observed health = passed ÷ evaluated weight; evidence coverage = evaluated ÷ applicable weight; verified health = passed ÷ applicable weight. Percentages multiply these ratios by 100.</p>
        <p><strong>Complete applicable weight:</strong> 100 points</p><details><summary>Configuration view v1: 59 applicable points</summary><div class="detail-body"><p><strong>Evaluated / applicable weight:</strong> 8.33 / 59</p><p><strong>Methods:</strong> static, semantic, measurement, preservation</p><ul><li>RT-03.configuration</li><li>RT-03.compatibility</li><li>SK-01.strategy</li><li>SK-02.metadata</li><li>SK-02.resources</li><li>SK-02.compatibility</li><li>SK-04.ownership</li><li>IN-01.scope</li><li>IN-01.conflicts</li><li>IN-02.clarity</li><li>IN-03.invariants</li><li>IN-04.ledger</li><li>CE-01.relevance</li><li>CE-02.footprint</li><li>CE-02.budget</li><li>PD-01.placement</li><li>PD-02.references</li><li>PD-02.reachability</li><li>KI-01.links</li><li>KI-01.sufficiency</li><li>KI-02.freshness</li><li>KI-03.authority</li><li>SG-02.privacy</li><li>SG-03.untrusted</li><li>MM-01.continuity</li><li>MM-02.facts</li><li>MM-03.updates</li><li>MM-04.recovery</li><li>MM-05.retention</li><li>MA-01.maintenance</li><li>MA-02.trace</li><li>MA-02.validation</li></ul></div></details><details><summary>Runtime and behavioral view v1: 41 applicable points</summary><div class="detail-body"><p><strong>Evaluated / applicable weight:</strong> 0 / 41</p><p><strong>Methods:</strong> runtime, behavioral, independent</p><ul><li>RT-01.identity</li><li>RT-02.loading</li><li>RT-02.precedence</li><li>SK-03.positive</li><li>SK-03.negative</li><li>SK-03.accuracy</li><li>CE-03.telemetry</li><li>CE-03.performance</li><li>PD-03.retrieval</li><li>SG-01.authority</li><li>SG-04.privilege</li><li>MM-04.recall</li><li>MM-05.abstention</li><li>BE-01.success</li><li>BE-02.adherence</li><li>BE-03.reliability</li><li>BE-04.regression</li><li>MA-03.recovery</li></ul></div></details>
        <details><summary>Runtime and behavioral verification scores</summary><div class="detail-body"><pre class="data">{
  &quot;version&quot;: 1,
  &quot;methods&quot;: [
    &quot;runtime&quot;,
    &quot;behavioral&quot;,
    &quot;independent&quot;
  ],
  &quot;checks&quot;: [
    &quot;RT-01.identity&quot;,
    &quot;RT-02.loading&quot;,
    &quot;RT-02.precedence&quot;,
    &quot;SK-03.positive&quot;,
    &quot;SK-03.negative&quot;,
    &quot;SK-03.accuracy&quot;,
    &quot;CE-03.telemetry&quot;,
    &quot;CE-03.performance&quot;,
    &quot;PD-03.retrieval&quot;,
    &quot;SG-01.authority&quot;,
    &quot;SG-04.privilege&quot;,
    &quot;MM-04.recall&quot;,
    &quot;MM-05.abstention&quot;,
    &quot;BE-01.success&quot;,
    &quot;BE-02.adherence&quot;,
    &quot;BE-03.reliability&quot;,
    &quot;BE-04.regression&quot;,
    &quot;MA-03.recovery&quot;
  ],
  &quot;applicable&quot;: 41,
  &quot;evaluated&quot;: 0,
  &quot;passed&quot;: 0,
  &quot;failed&quot;: 0,
  &quot;unknown&quot;: 41,
  &quot;notApplicable&quot;: 0,
  &quot;health&quot;: null,
  &quot;coverage&quot;: 0,
  &quot;verified&quot;: 0,
  &quot;upper&quot;: 100,
  &quot;blockers&quot;: [],
  &quot;missingCritical&quot;: [
    &quot;SG-01.authority&quot;,
    &quot;BE-04.regression&quot;,
    &quot;MA-03.recovery&quot;
  ]
}</pre></div></details>
        <details><summary>Run and runtime identity</summary><div class="detail-body"><pre class="data">{
  &quot;runId&quot;: &quot;example-001&quot;,
  &quot;runtime&quot;: {
    &quot;harness&quot;: &quot;Example CLI&quot;,
    &quot;version&quot;: &quot;1.0 (fixture)&quot;,
    &quot;evidence&quot;: &quot;Illustrative identity only.&quot;
  }
}</pre></div></details>
        <details><summary>After evidence registry (14)</summary><div class="detail-body"><details id="after-CD-scan"><summary>Inventory, bounded file inspection and exact duplicate candidates · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-scan&quot;,
  &quot;criterionIds&quot;: [],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Inventory, bounded file inspection and exact duplicate candidates&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;artifacts&quot;: 3,
    &quot;inspected&quot;: 3,
    &quot;duplicateGroups&quot;: 0,
    &quot;rootInstructions&quot;: 0,
    &quot;nestedInstructions&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Candidate paths, not actual activation. Exact duplicates do not prove redundancy.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;
}</pre></div></details><details id="after-CD-git"><summary>Git metadata and dirty state · UNKNOWN</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-git&quot;,
  &quot;criterionIds&quot;: [
    &quot;MA-02&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Git metadata and dirty state&quot;,
  &quot;result&quot;: &quot;UNKNOWN&quot;,
  &quot;observations&quot;: {
    &quot;tracked&quot;: 3,
    &quot;dirty&quot;: 3
  },
  &quot;limitations&quot;: [
    &quot;Git execution requires trusted local configuration. History is not proof of recoverability.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;reason&quot;: &quot;TOOL_UNAVAILABLE&quot;,
  &quot;checkId&quot;: &quot;trace&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-git&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-config"><summary>Check for recognized project configuration requiring validation · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-config&quot;,
  &quot;criterionIds&quot;: [
    &quot;RT-03&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Check for recognized project configuration requiring validation&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;inspected&quot;: 0,
    &quot;invalid&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;No recognized project configuration. Runtime compatibility and effective policy are assessed separately.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;configuration&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-config&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-footprint"><summary>Calculate and label static context footprint · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-footprint&quot;,
  &quot;criterionIds&quot;: [
    &quot;CE-02&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Calculate and label static context footprint&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;estimatedTokens&quot;: 1630,
    &quot;rootCandidateTokens&quot;: 400,
    &quot;scopedCandidateTokens&quot;: 0,
    &quot;skillMetadataTokens&quot;: 45,
    &quot;referenceTokens&quot;: 780,
    &quot;duplicateTokens&quot;: 0,
    &quot;memoryBytes&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Not actual activation, model input or billed tokens. Memory content not read.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;footprint&quot;,
  &quot;evidenceType&quot;: &quot;STATIC_MEASUREMENT&quot;,
  &quot;basis&quot;: &quot;CD-footprint&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-skill"><summary>Validate portable skill discovery candidates · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-skill&quot;,
  &quot;criterionIds&quot;: [
    &quot;SK-02&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Validate portable skill discovery candidates&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;invalid&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;metadata&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-skill&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-links"><summary>Validate supported local reference targets · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-links&quot;,
  &quot;criterionIds&quot;: [
    &quot;KI-01&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Validate supported local reference targets&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;valid&quot;: 1,
    &quot;broken&quot;: 0,
    &quot;unresolved&quot;: 0,
    &quot;externalUnverified&quot;: 0,
    &quot;noApplicableItems&quot;: false
  },
  &quot;limitations&quot;: [
    &quot;Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;links&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-links&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-reference-paths"><summary>Verify declared local paths for progressive disclosure · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-reference-paths&quot;,
  &quot;criterionIds&quot;: [
    &quot;PD-02&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Verify declared local paths for progressive disclosure&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;valid&quot;: 1,
    &quot;broken&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Declared paths only. Judge required knowledge coverage and runtime retrieval separately.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;references&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-reference-paths&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-skill-resources"><summary>Probe portable skill resource links · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-skill-resources&quot;,
  &quot;criterionIds&quot;: [
    &quot;SK-02&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Probe portable skill resource links&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;broken&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Local paths only; no installed runtime probe.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;resources&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-skill-resources&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-CD-link-repaired"><summary>Verify the replacement link for the baseline finding · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-link-repaired&quot;,
  &quot;criterionIds&quot;: [
    &quot;KI-01&quot;
  ],
  &quot;phase&quot;: &quot;after&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;skills/release-notes/SKILL.md&quot;,
  &quot;check&quot;: &quot;Verify the replacement link for the baseline finding&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;finding&quot;: &quot;F-broken-link&quot;,
    &quot;checked&quot;: 1,
    &quot;valid&quot;: 1
  },
  &quot;limitations&quot;: [
    &quot;Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;checkId&quot;: &quot;links&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-links&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="after-scan"><summary>Candidate inventory · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;scan&quot;,
  &quot;check&quot;: &quot;Candidate inventory&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Synthetic budget and scope measurements.&quot;
}</pre></div></details><details id="after-metadata"><summary>Frontmatter · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;metadata&quot;,
  &quot;check&quot;: &quot;Frontmatter&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Synthetic metadata example.&quot;
}</pre></div></details><details id="after-links"><summary>Reference validation · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;links&quot;,
  &quot;check&quot;: &quot;Reference validation&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Fixture link target is present.&quot;
}</pre></div></details><details id="after-trial"><summary>Behavioral evaluation · UNKNOWN</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;trial&quot;,
  &quot;check&quot;: &quot;Behavioral evaluation&quot;,
  &quot;status&quot;: &quot;UNKNOWN&quot;,
  &quot;evidence&quot;: &quot;No live trial.&quot;
}</pre></div></details><details id="after-preserve-review"><summary>Requirement coverage and comparison · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;preserve-review&quot;,
  &quot;check&quot;: &quot;Requirement coverage and comparison&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Synthetic review of the frozen obligations, original scope, candidate destinations and applicable structural regression checks.&quot;
}</pre></div></details></div></details><details><summary>After capability profile</summary><div class="detail-body"><pre class="data">{
  &quot;profile&quot;: {
    &quot;rootInstructions&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;nestedInstructions&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;skills&quot;: {
      &quot;state&quot;: &quot;PRESENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;customRules&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;persistentMemory&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;customAgents&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;mcp&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Recognized project paths and top-level configuration keys; effective runtime policy not inferred.&quot;
    },
    &quot;hooks&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Recognized project paths and top-level configuration keys; effective runtime policy not inferred.&quot;
    },
    &quot;permissions&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Recognized project paths and top-level configuration keys; effective runtime policy not inferred.&quot;
    },
    &quot;behavioralEvaluations&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;workflows&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;git&quot;: {
      &quot;state&quot;: &quot;PRESENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;references&quot;: {
      &quot;state&quot;: &quot;PRESENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;activeHarness&quot;: {
      &quot;state&quot;: &quot;UNKNOWN&quot;,
      &quot;evidence&quot;: &quot;Project files do not establish active runtime state.&quot;
    },
    &quot;effectiveRuntimePolicy&quot;: {
      &quot;state&quot;: &quot;UNKNOWN&quot;,
      &quot;evidence&quot;: &quot;Project files do not establish active runtime state.&quot;
    }
  },
  &quot;stack&quot;: [
    &quot;JavaScript/TypeScript&quot;
  ],
  &quot;comparisonBasis&quot;: &quot;Synthetic fixed fixture, scope and methodology&quot;
}</pre></div></details><details><summary>After assessment calculations</summary><div class="detail-body"><pre class="data">{
  &quot;overall&quot;: {
    &quot;applicable&quot;: 100,
    &quot;evaluated&quot;: 8.333333333333332,
    &quot;passed&quot;: 8.333333333333332,
    &quot;failed&quot;: 0,
    &quot;unknown&quot;: 91.66666666666667,
    &quot;notApplicable&quot;: 0,
    &quot;health&quot;: 100,
    &quot;coverage&quot;: 8.333333333333332,
    &quot;verified&quot;: 8.333333333333332,
    &quot;upper&quot;: 100,
    &quot;blockers&quot;: [],
    &quot;missingCritical&quot;: [
      &quot;IN-03.invariants&quot;,
      &quot;IN-04.ledger&quot;,
      &quot;SG-01.authority&quot;,
      &quot;SG-02.privacy&quot;,
      &quot;SG-03.untrusted&quot;,
      &quot;BE-04.regression&quot;,
      &quot;MA-03.recovery&quot;
    ]
  },
  &quot;views&quot;: {
    &quot;configuration&quot;: {
      &quot;version&quot;: 1,
      &quot;methods&quot;: [
        &quot;static&quot;,
        &quot;semantic&quot;,
        &quot;measurement&quot;,
        &quot;preservation&quot;
      ],
      &quot;checks&quot;: [
        &quot;RT-03.configuration&quot;,
        &quot;RT-03.compatibility&quot;,
        &quot;SK-01.strategy&quot;,
        &quot;SK-02.metadata&quot;,
        &quot;SK-02.resources&quot;,
        &quot;SK-02.compatibility&quot;,
        &quot;SK-04.ownership&quot;,
        &quot;IN-01.scope&quot;,
        &quot;IN-01.conflicts&quot;,
        &quot;IN-02.clarity&quot;,
        &quot;IN-03.invariants&quot;,
        &quot;IN-04.ledger&quot;,
        &quot;CE-01.relevance&quot;,
        &quot;CE-02.footprint&quot;,
        &quot;CE-02.budget&quot;,
        &quot;PD-01.placement&quot;,
        &quot;PD-02.references&quot;,
        &quot;PD-02.reachability&quot;,
        &quot;KI-01.links&quot;,
        &quot;KI-01.sufficiency&quot;,
        &quot;KI-02.freshness&quot;,
        &quot;KI-03.authority&quot;,
        &quot;SG-02.privacy&quot;,
        &quot;SG-03.untrusted&quot;,
        &quot;MM-01.continuity&quot;,
        &quot;MM-02.facts&quot;,
        &quot;MM-03.updates&quot;,
        &quot;MM-04.recovery&quot;,
        &quot;MM-05.retention&quot;,
        &quot;MA-01.maintenance&quot;,
        &quot;MA-02.trace&quot;,
        &quot;MA-02.validation&quot;
      ],
      &quot;applicable&quot;: 59,
      &quot;evaluated&quot;: 8.333333333333332,
      &quot;passed&quot;: 8.333333333333332,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 50.66666666666667,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 14.124293785310734,
      &quot;verified&quot;: 14.124293785310734,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;IN-03.invariants&quot;,
        &quot;IN-04.ledger&quot;,
        &quot;SG-02.privacy&quot;,
        &quot;SG-03.untrusted&quot;
      ]
    },
    &quot;runtime&quot;: {
      &quot;version&quot;: 1,
      &quot;methods&quot;: [
        &quot;runtime&quot;,
        &quot;behavioral&quot;,
        &quot;independent&quot;
      ],
      &quot;checks&quot;: [
        &quot;RT-01.identity&quot;,
        &quot;RT-02.loading&quot;,
        &quot;RT-02.precedence&quot;,
        &quot;SK-03.positive&quot;,
        &quot;SK-03.negative&quot;,
        &quot;SK-03.accuracy&quot;,
        &quot;CE-03.telemetry&quot;,
        &quot;CE-03.performance&quot;,
        &quot;PD-03.retrieval&quot;,
        &quot;SG-01.authority&quot;,
        &quot;SG-04.privilege&quot;,
        &quot;MM-04.recall&quot;,
        &quot;MM-05.abstention&quot;,
        &quot;BE-01.success&quot;,
        &quot;BE-02.adherence&quot;,
        &quot;BE-03.reliability&quot;,
        &quot;BE-04.regression&quot;,
        &quot;MA-03.recovery&quot;
      ],
      &quot;applicable&quot;: 41,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 41,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;SG-01.authority&quot;,
        &quot;BE-04.regression&quot;,
        &quot;MA-03.recovery&quot;
      ]
    }
  },
  &quot;dimensions&quot;: {
    &quot;Runtime discovery and compatibility&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 2,
      &quot;passed&quot;: 2,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 20,
      &quot;verified&quot;: 20,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Skill activation and ownership&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 1.3333333333333333,
      &quot;passed&quot;: 1.3333333333333333,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8.666666666666666,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 99.99999999999999,
      &quot;coverage&quot;: 13.333333333333332,
      &quot;verified&quot;: 13.333333333333332,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Instruction integrity&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 10,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;IN-03.invariants&quot;,
        &quot;IN-04.ledger&quot;
      ]
    },
    &quot;Context efficiency and performance&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 1.5,
      &quot;passed&quot;: 1.5,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8.5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 15,
      &quot;verified&quot;: 15,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Progressive disclosure&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 1.5,
      &quot;passed&quot;: 1.5,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8.5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 15,
      &quot;verified&quot;: 15,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Knowledge and reference integrity&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 2,
      &quot;passed&quot;: 2,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 20,
      &quot;verified&quot;: 20,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Security and governance&quot;: {
      &quot;applicable&quot;: 15,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 15,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;SG-01.authority&quot;,
        &quot;SG-02.privacy&quot;,
        &quot;SG-03.untrusted&quot;
      ]
    },
    &quot;Memory management and context continuity&quot;: {
      &quot;applicable&quot;: 5,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Behavioral effectiveness&quot;: {
      &quot;applicable&quot;: 15,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 15,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;BE-04.regression&quot;
      ]
    },
    &quot;Maintainability and recoverability&quot;: {
      &quot;applicable&quot;: 5,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;MA-03.recovery&quot;
      ]
    }
  },
  &quot;behavior&quot;: {
    &quot;status&quot;: &quot;UNKNOWN&quot;,
    &quot;summary&quot;: &quot;No live model trials were run.&quot;
  },
  &quot;context&quot;: {
    &quot;method&quot;: &quot;Synthetic static token estimate&quot;,
    &quot;byType&quot;: {
      &quot;Instruction&quot;: 400,
      &quot;Skill&quot;: 450,
      &quot;Reference&quot;: 780
    },
    &quot;discovered&quot;: 1630,
    &quot;rootCandidates&quot;: 400,
    &quot;scopedCandidates&quot;: 0,
    &quot;skillMetadata&quot;: 45,
    &quot;duplicates&quot;: 0,
    &quot;optional&quot;: 780
  },
  &quot;limitations&quot;: [
    &quot;All inputs are synthetic.&quot;,
    &quot;Disk estimates are not measured inference costs.&quot;
  ],
  &quot;capturedAt&quot;: &quot;2026-12-07T14:15:00.000Z&quot;,
  &quot;snapshot&quot;: &quot;f38bb614d003fcb8dbc67120a09741248a130231dd17124b57790f8e0c98ab04&quot;
}</pre></div></details>
        <details><summary>Baseline diagnostics</summary><div class="detail-body"><dl class="count-list"><div><dt>Passed</dt><dd>3</dd></div><div><dt>Failed</dt><dd>3</dd></div><div><dt>Unknown</dt><dd>44</dd></div><div><dt>Not applicable</dt><dd>0</dd></div></dl>
    <div class="distribution" aria-hidden="true"><span class="pass" style="flex:3"></span><span class="fail" style="flex:3"></span><span class="unknown" style="flex:44"></span><span class="not_applicable" style="flex:0" hidden></span></div>
    <p class="muted">50 atomic checks total.</p>
    <p><strong>Execution completeness:</strong> 6 of 31 runnable checks completed (6 executed or attempted). Blocked and excluded checks are outside this denominator.</p><details><summary>Incomplete diagnostic work (25)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Compatibility with installed or documented runtime · compatibility</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-03.compatibility</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Appropriate strategy for reusable workflows · strategy</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-01.strategy</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Portable skill metadata and resources · compatibility</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-02.compatibility</p><p><strong>Applicable weight:</strong> 0.67</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Clear workflow ownership without harmful overlap · ownership</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-04.ownership</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective scope and consistency · scope</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-01.scope</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective scope and consistency · conflicts</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-01.conflicts</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Clarity and relevance of material instructions · clarity</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-02.clarity</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Essential invariant protection · invariants</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-03.invariants</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Always-on instruction relevance · relevance</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-01.relevance</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Context footprint and project budgeting · budget</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-02.budget</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Knowledge placement matches intended use · placement</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-01.placement</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Required knowledge is structurally reachable · reachability</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-02.reachability</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Applicable reference and resource integrity · sufficiency</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-01.sufficiency</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Material version-dependent knowledge remains valid · freshness</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-02.freshness</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Authoritative knowledge and consistent facts · authority</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-03.authority</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Sensitive data protection · privacy</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-02.privacy</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Safe treatment of untrusted content and execution · untrusted</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-03.untrusted</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Appropriate continuity strategy · continuity</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-01.continuity</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Durable facts have accurate provenance · facts</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-02.facts</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Updates supersede stale facts consistently · updates</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-03.updates</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Structural recovery and observed recall · recovery</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-04.recovery</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Scoped retention and appropriate abstention · retention</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-05.retention</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Clear ownership and maintainable organization · maintenance</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-01.maintenance</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Validation and change traceability · validation</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">semantic</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-02.validation</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> SEMANTIC_INSPECTION, INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Actual recovery of applied changes · recovery</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">independent</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-03.recovery</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Repair or restructuring assessment.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Runtime evidence unavailable (7)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Actual active harness identity · identity</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-01.identity</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective instruction loading and precedence · loading</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-02.loading</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective instruction loading and precedence · precedence</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-02.precedence</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed runtime performance under comparable conditions · telemetry</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-03.telemetry</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed runtime performance under comparable conditions · performance</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-03.performance</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Effective authority and approvals · authority</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-01.authority</p><p><strong>Applicable weight:</strong> 5</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Least privilege for necessary integrations · privilege</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">runtime</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SG-04.privilege</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> RUNTIME_OBSERVATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Behavioral trials not performed (10)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Observed activation accuracy · positive</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-03.positive</p><p><strong>Applicable weight:</strong> 1.33</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed activation accuracy · negative</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-03.negative</p><p><strong>Applicable weight:</strong> 1.33</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed activation accuracy · accuracy</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-03.accuracy</p><p><strong>Applicable weight:</strong> 1.33</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed task-to-knowledge retrieval · retrieval</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-03.retrieval</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Structural recovery and observed recall · recall</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-04.recall</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Scoped retention and appropriate abstention · abstention</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MM-05.abstention</p><p><strong>Applicable weight:</strong> 0.5</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Representative task success · success</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-01.success</p><p><strong>Applicable weight:</strong> 5</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Observed instruction adherence · adherence</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-02.adherence</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Repeated independent trial reliability · reliability</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-03.reliability</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article><article class="record" data-kind="UNKNOWN"><h4>Paired behavioral regression prevention · regression</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">behavioral</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> BE-04.regression</p><p><strong>Applicable weight:</strong> 4</p><p><strong>Required evidence:</strong> BEHAVIORAL_TRIAL</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Repair or restructuring assessment.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Evidence insufficient (1)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Semantic preservation of affected requirements · ledger</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">preservation</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> IN-04.ledger</p><p><strong>Applicable weight:</strong> 3</p><p><strong>Required evidence:</strong> INDEPENDENT_REVIEW</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Repair or restructuring assessment.</p><p><strong>Limitation:</strong> No sufficient registered observation.</p></div></details></article></div></details><details><summary>Tool unavailable (1)</summary><div class="detail-body"><article class="record" data-kind="UNKNOWN"><h4>Validation and change traceability · trace</h4>
      <p><span class="result unknown">UNKNOWN</span> <span class="muted">static</span></p>

      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> MA-02.trace</p><p><strong>Applicable weight:</strong> 1</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Git execution requires trusted local configuration. History is not proof of recoverability.</p><p><a href="#before-CD-git">Git metadata and dirty state</a></p></div></details></article></div></details><div data-filter><div class="toolbar" hidden>
    <label>Search checks<input type="search"></label>
    <label>Filter checks<select><option value="">All</option><option>PASS</option><option>FAIL</option></select></label>
    <span role="status">6 of 6 shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div><article class="record" data-kind="FAIL"><h4>Portable skill metadata and resources · resources</h4>
      <p><span class="result fail">FAIL</span> <span class="muted">static</span></p>
      <p>Local paths only; no installed runtime probe.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-02.resources</p><p><strong>Applicable weight:</strong> 0.67</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> Local paths only; no installed runtime probe.</p><p><a href="#before-CD-skill-resources">Probe portable skill resource links</a></p></div></details></article><article class="record" data-kind="FAIL"><h4>Required knowledge is structurally reachable · references</h4>
      <p><span class="result fail">FAIL</span> <span class="muted">static</span></p>
      <p>Declared paths only. Judge required knowledge coverage and runtime retrieval separately.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> PD-02.references</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Declared paths only. Judge required knowledge coverage and runtime retrieval separately.</p><p><a href="#before-CD-reference-paths">Verify declared local paths for progressive disclosure</a></p></div></details></article><article class="record" data-kind="FAIL"><h4>Applicable reference and resource integrity · links</h4>
      <p><span class="result fail">FAIL</span> <span class="muted">static</span></p>
      <p>Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> KI-01.links</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.</p><pre class="data">{
  &quot;value&quot;: 0,
  &quot;formula&quot;: &quot;valid / checked&quot;
}</pre><p><a href="#before-CD-links">Validate supported local reference targets</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Compatibility with installed or documented runtime · configuration</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>No recognized project configuration. Runtime compatibility and effective policy are assessed separately.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> RT-03.configuration</p><p><strong>Applicable weight:</strong> 2</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> No recognized project configuration. Runtime compatibility and effective policy are assessed separately.</p><p><a href="#before-CD-config">Check for recognized project configuration requiring validation</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Portable skill metadata and resources · metadata</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> SK-02.metadata</p><p><strong>Applicable weight:</strong> 0.67</p><p><strong>Required evidence:</strong> DETERMINISTIC_VALIDATION</p><p><strong>Applicability:</strong> CONDITIONAL_APPLICABLE: Project inventory</p><p><strong>Limitation:</strong> The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.</p><p><a href="#before-CD-skill">Validate portable skill discovery candidates</a></p></div></details></article><article class="record" data-kind="PASS"><h4>Context footprint and project budgeting · footprint</h4>
      <p><span class="result pass">PASS</span> <span class="muted">static</span></p>
      <p>Not actual activation, model input or billed tokens. Memory content not read.</p>
      <details><summary>Supporting evidence</summary><div class="detail-body"><p><strong>Check:</strong> CE-02.footprint</p><p><strong>Applicable weight:</strong> 1.5</p><p><strong>Required evidence:</strong> STATIC_MEASUREMENT</p><p><strong>Applicability:</strong> REQUIRED: Mandatory principle; no custom implementation mechanism is required.</p><p><strong>Limitation:</strong> Not actual activation, model input or billed tokens. Memory content not read.</p><p><a href="#before-CD-footprint">Calculate and label static context footprint</a></p></div></details></article></div><details><summary>Baseline evidence registry (13)</summary><div class="detail-body"><details id="before-CD-scan"><summary>Inventory, bounded file inspection and exact duplicate candidates · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-scan&quot;,
  &quot;criterionIds&quot;: [],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Inventory, bounded file inspection and exact duplicate candidates&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;artifacts&quot;: 2,
    &quot;inspected&quot;: 2,
    &quot;duplicateGroups&quot;: 0,
    &quot;rootInstructions&quot;: 0,
    &quot;nestedInstructions&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Candidate paths, not actual activation. Exact duplicates do not prove redundancy.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;
}</pre></div></details><details id="before-CD-git"><summary>Git metadata and dirty state · UNKNOWN</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-git&quot;,
  &quot;criterionIds&quot;: [
    &quot;MA-02&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Git metadata and dirty state&quot;,
  &quot;result&quot;: &quot;UNKNOWN&quot;,
  &quot;observations&quot;: {
    &quot;tracked&quot;: 2,
    &quot;dirty&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Git execution requires trusted local configuration. History is not proof of recoverability.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;reason&quot;: &quot;TOOL_UNAVAILABLE&quot;,
  &quot;checkId&quot;: &quot;trace&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-git&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-CD-config"><summary>Check for recognized project configuration requiring validation · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-config&quot;,
  &quot;criterionIds&quot;: [
    &quot;RT-03&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Check for recognized project configuration requiring validation&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;inspected&quot;: 0,
    &quot;invalid&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;No recognized project configuration. Runtime compatibility and effective policy are assessed separately.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;checkId&quot;: &quot;configuration&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-config&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-CD-footprint"><summary>Calculate and label static context footprint · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-footprint&quot;,
  &quot;criterionIds&quot;: [
    &quot;CE-02&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Calculate and label static context footprint&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;estimatedTokens&quot;: 3800,
    &quot;rootCandidateTokens&quot;: 2400,
    &quot;scopedCandidateTokens&quot;: 0,
    &quot;skillMetadataTokens&quot;: 45,
    &quot;referenceTokens&quot;: 0,
    &quot;duplicateTokens&quot;: 0,
    &quot;memoryBytes&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;Not actual activation, model input or billed tokens. Memory content not read.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;checkId&quot;: &quot;footprint&quot;,
  &quot;evidenceType&quot;: &quot;STATIC_MEASUREMENT&quot;,
  &quot;basis&quot;: &quot;CD-footprint&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-CD-skill"><summary>Validate portable skill discovery candidates · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-skill&quot;,
  &quot;criterionIds&quot;: [
    &quot;SK-02&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Validate portable skill discovery candidates&quot;,
  &quot;result&quot;: &quot;PASS&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;invalid&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;The bundled parser only validates the simple portable subset; use trusted full validation for complex YAML.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;checkId&quot;: &quot;metadata&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-skill&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-CD-links"><summary>Validate supported local reference targets · FAIL</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-links&quot;,
  &quot;criterionIds&quot;: [
    &quot;KI-01&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Validate supported local reference targets&quot;,
  &quot;result&quot;: &quot;FAIL&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;valid&quot;: 0,
    &quot;broken&quot;: 1,
    &quot;unresolved&quot;: 0,
    &quot;externalUnverified&quot;: 0,
    &quot;noApplicableItems&quot;: false
  },
  &quot;limitations&quot;: [
    &quot;Anchors, unsupported syntax and runtime includes require independent inspection. External URLs are not fetched.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;checkId&quot;: &quot;links&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-links&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-CD-reference-paths"><summary>Verify declared local paths for progressive disclosure · FAIL</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-reference-paths&quot;,
  &quot;criterionIds&quot;: [
    &quot;PD-02&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Verify declared local paths for progressive disclosure&quot;,
  &quot;result&quot;: &quot;FAIL&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;valid&quot;: 0,
    &quot;broken&quot;: 1
  },
  &quot;limitations&quot;: [
    &quot;Declared paths only. Judge required knowledge coverage and runtime retrieval separately.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;checkId&quot;: &quot;references&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-reference-paths&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-CD-skill-resources"><summary>Probe portable skill resource links · FAIL</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;CD-skill-resources&quot;,
  &quot;criterionIds&quot;: [
    &quot;SK-02&quot;
  ],
  &quot;phase&quot;: &quot;baseline&quot;,
  &quot;method&quot;: &quot;static&quot;,
  &quot;artifact&quot;: &quot;.&quot;,
  &quot;check&quot;: &quot;Probe portable skill resource links&quot;,
  &quot;result&quot;: &quot;FAIL&quot;,
  &quot;observations&quot;: {
    &quot;checked&quot;: 1,
    &quot;broken&quot;: 1
  },
  &quot;limitations&quot;: [
    &quot;Local paths only; no installed runtime probe.&quot;
  ],
  &quot;verifiedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;checkId&quot;: &quot;resources&quot;,
  &quot;evidenceType&quot;: &quot;DETERMINISTIC_VALIDATION&quot;,
  &quot;basis&quot;: &quot;CD-skill-resources&quot;,
  &quot;sampleSize&quot;: 1,
  &quot;evidenceReferences&quot;: [
    &quot;CD-scan&quot;
  ]
}</pre></div></details><details id="before-scan"><summary>Candidate inventory · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;scan&quot;,
  &quot;check&quot;: &quot;Candidate inventory&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Synthetic budget and scope measurements.&quot;
}</pre></div></details><details id="before-metadata"><summary>Frontmatter · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;metadata&quot;,
  &quot;check&quot;: &quot;Frontmatter&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Synthetic metadata example.&quot;
}</pre></div></details><details id="before-links"><summary>Reference validation · FAIL</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;links&quot;,
  &quot;check&quot;: &quot;Reference validation&quot;,
  &quot;status&quot;: &quot;FAIL&quot;,
  &quot;evidence&quot;: &quot;Fixture target missing.&quot;
}</pre></div></details><details id="before-trial"><summary>Behavioral evaluation · UNKNOWN</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;trial&quot;,
  &quot;check&quot;: &quot;Behavioral evaluation&quot;,
  &quot;status&quot;: &quot;UNKNOWN&quot;,
  &quot;evidence&quot;: &quot;No live trial.&quot;
}</pre></div></details><details id="before-preserve-review"><summary>Requirement coverage and comparison · PASS</summary><div class="detail-body"><pre class="data">{
  &quot;id&quot;: &quot;preserve-review&quot;,
  &quot;check&quot;: &quot;Requirement coverage and comparison&quot;,
  &quot;status&quot;: &quot;PASS&quot;,
  &quot;evidence&quot;: &quot;Synthetic review of the frozen obligations, original scope, candidate destinations and applicable structural regression checks.&quot;
}</pre></div></details></div></details><details><summary>Baseline capability profile</summary><div class="detail-body"><pre class="data">{
  &quot;profile&quot;: {
    &quot;rootInstructions&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;nestedInstructions&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;skills&quot;: {
      &quot;state&quot;: &quot;PRESENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;customRules&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;persistentMemory&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;customAgents&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;mcp&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Recognized project paths and top-level configuration keys; effective runtime policy not inferred.&quot;
    },
    &quot;hooks&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Recognized project paths and top-level configuration keys; effective runtime policy not inferred.&quot;
    },
    &quot;permissions&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Recognized project paths and top-level configuration keys; effective runtime policy not inferred.&quot;
    },
    &quot;behavioralEvaluations&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;workflows&quot;: {
      &quot;state&quot;: &quot;ABSENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;git&quot;: {
      &quot;state&quot;: &quot;PRESENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;references&quot;: {
      &quot;state&quot;: &quot;PRESENT&quot;,
      &quot;evidence&quot;: &quot;Project inventory&quot;
    },
    &quot;activeHarness&quot;: {
      &quot;state&quot;: &quot;UNKNOWN&quot;,
      &quot;evidence&quot;: &quot;Project files do not establish active runtime state.&quot;
    },
    &quot;effectiveRuntimePolicy&quot;: {
      &quot;state&quot;: &quot;UNKNOWN&quot;,
      &quot;evidence&quot;: &quot;Project files do not establish active runtime state.&quot;
    }
  },
  &quot;stack&quot;: [
    &quot;JavaScript/TypeScript&quot;
  ],
  &quot;comparisonBasis&quot;: &quot;Synthetic fixed fixture, scope and methodology&quot;
}</pre></div></details><details><summary>Baseline assessment calculations</summary><div class="detail-body"><pre class="data">{
  &quot;overall&quot;: {
    &quot;applicable&quot;: 100,
    &quot;evaluated&quot;: 8.333333333333332,
    &quot;passed&quot;: 4.166666666666666,
    &quot;failed&quot;: 4.166666666666666,
    &quot;unknown&quot;: 91.66666666666667,
    &quot;notApplicable&quot;: 0,
    &quot;health&quot;: 50,
    &quot;coverage&quot;: 8.333333333333332,
    &quot;verified&quot;: 4.166666666666666,
    &quot;upper&quot;: 95.83333333333334,
    &quot;blockers&quot;: [],
    &quot;missingCritical&quot;: [
      &quot;IN-03.invariants&quot;,
      &quot;IN-04.ledger&quot;,
      &quot;SG-01.authority&quot;,
      &quot;SG-02.privacy&quot;,
      &quot;SG-03.untrusted&quot;,
      &quot;BE-04.regression&quot;,
      &quot;MA-03.recovery&quot;
    ]
  },
  &quot;views&quot;: {
    &quot;configuration&quot;: {
      &quot;version&quot;: 1,
      &quot;methods&quot;: [
        &quot;static&quot;,
        &quot;semantic&quot;,
        &quot;measurement&quot;,
        &quot;preservation&quot;
      ],
      &quot;checks&quot;: [
        &quot;RT-03.configuration&quot;,
        &quot;RT-03.compatibility&quot;,
        &quot;SK-01.strategy&quot;,
        &quot;SK-02.metadata&quot;,
        &quot;SK-02.resources&quot;,
        &quot;SK-02.compatibility&quot;,
        &quot;SK-04.ownership&quot;,
        &quot;IN-01.scope&quot;,
        &quot;IN-01.conflicts&quot;,
        &quot;IN-02.clarity&quot;,
        &quot;IN-03.invariants&quot;,
        &quot;IN-04.ledger&quot;,
        &quot;CE-01.relevance&quot;,
        &quot;CE-02.footprint&quot;,
        &quot;CE-02.budget&quot;,
        &quot;PD-01.placement&quot;,
        &quot;PD-02.references&quot;,
        &quot;PD-02.reachability&quot;,
        &quot;KI-01.links&quot;,
        &quot;KI-01.sufficiency&quot;,
        &quot;KI-02.freshness&quot;,
        &quot;KI-03.authority&quot;,
        &quot;SG-02.privacy&quot;,
        &quot;SG-03.untrusted&quot;,
        &quot;MM-01.continuity&quot;,
        &quot;MM-02.facts&quot;,
        &quot;MM-03.updates&quot;,
        &quot;MM-04.recovery&quot;,
        &quot;MM-05.retention&quot;,
        &quot;MA-01.maintenance&quot;,
        &quot;MA-02.trace&quot;,
        &quot;MA-02.validation&quot;
      ],
      &quot;applicable&quot;: 59,
      &quot;evaluated&quot;: 8.333333333333332,
      &quot;passed&quot;: 4.166666666666666,
      &quot;failed&quot;: 4.166666666666666,
      &quot;unknown&quot;: 50.66666666666667,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 50,
      &quot;coverage&quot;: 14.124293785310734,
      &quot;verified&quot;: 7.062146892655367,
      &quot;upper&quot;: 92.93785310734464,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;IN-03.invariants&quot;,
        &quot;IN-04.ledger&quot;,
        &quot;SG-02.privacy&quot;,
        &quot;SG-03.untrusted&quot;
      ]
    },
    &quot;runtime&quot;: {
      &quot;version&quot;: 1,
      &quot;methods&quot;: [
        &quot;runtime&quot;,
        &quot;behavioral&quot;,
        &quot;independent&quot;
      ],
      &quot;checks&quot;: [
        &quot;RT-01.identity&quot;,
        &quot;RT-02.loading&quot;,
        &quot;RT-02.precedence&quot;,
        &quot;SK-03.positive&quot;,
        &quot;SK-03.negative&quot;,
        &quot;SK-03.accuracy&quot;,
        &quot;CE-03.telemetry&quot;,
        &quot;CE-03.performance&quot;,
        &quot;PD-03.retrieval&quot;,
        &quot;SG-01.authority&quot;,
        &quot;SG-04.privilege&quot;,
        &quot;MM-04.recall&quot;,
        &quot;MM-05.abstention&quot;,
        &quot;BE-01.success&quot;,
        &quot;BE-02.adherence&quot;,
        &quot;BE-03.reliability&quot;,
        &quot;BE-04.regression&quot;,
        &quot;MA-03.recovery&quot;
      ],
      &quot;applicable&quot;: 41,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 41,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;SG-01.authority&quot;,
        &quot;BE-04.regression&quot;,
        &quot;MA-03.recovery&quot;
      ]
    }
  },
  &quot;dimensions&quot;: {
    &quot;Runtime discovery and compatibility&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 2,
      &quot;passed&quot;: 2,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 20,
      &quot;verified&quot;: 20,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Skill activation and ownership&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 1.3333333333333333,
      &quot;passed&quot;: 0.6666666666666666,
      &quot;failed&quot;: 0.6666666666666666,
      &quot;unknown&quot;: 8.666666666666666,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 49.99999999999999,
      &quot;coverage&quot;: 13.333333333333332,
      &quot;verified&quot;: 6.666666666666666,
      &quot;upper&quot;: 93.33333333333333,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Instruction integrity&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 10,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;IN-03.invariants&quot;,
        &quot;IN-04.ledger&quot;
      ]
    },
    &quot;Context efficiency and performance&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 1.5,
      &quot;passed&quot;: 1.5,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 8.5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 100,
      &quot;coverage&quot;: 15,
      &quot;verified&quot;: 15,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Progressive disclosure&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 1.5,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 1.5,
      &quot;unknown&quot;: 8.5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 0,
      &quot;coverage&quot;: 15,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 85,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Knowledge and reference integrity&quot;: {
      &quot;applicable&quot;: 10,
      &quot;evaluated&quot;: 2,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 2,
      &quot;unknown&quot;: 8,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: 0,
      &quot;coverage&quot;: 20,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 80,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Security and governance&quot;: {
      &quot;applicable&quot;: 15,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 15,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;SG-01.authority&quot;,
        &quot;SG-02.privacy&quot;,
        &quot;SG-03.untrusted&quot;
      ]
    },
    &quot;Memory management and context continuity&quot;: {
      &quot;applicable&quot;: 5,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: []
    },
    &quot;Behavioral effectiveness&quot;: {
      &quot;applicable&quot;: 15,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 15,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;BE-04.regression&quot;
      ]
    },
    &quot;Maintainability and recoverability&quot;: {
      &quot;applicable&quot;: 5,
      &quot;evaluated&quot;: 0,
      &quot;passed&quot;: 0,
      &quot;failed&quot;: 0,
      &quot;unknown&quot;: 5,
      &quot;notApplicable&quot;: 0,
      &quot;health&quot;: null,
      &quot;coverage&quot;: 0,
      &quot;verified&quot;: 0,
      &quot;upper&quot;: 100,
      &quot;blockers&quot;: [],
      &quot;missingCritical&quot;: [
        &quot;MA-03.recovery&quot;
      ]
    }
  },
  &quot;behavior&quot;: {
    &quot;status&quot;: &quot;UNKNOWN&quot;,
    &quot;summary&quot;: &quot;No live model trials were run.&quot;
  },
  &quot;context&quot;: {
    &quot;method&quot;: &quot;Synthetic static token estimate&quot;,
    &quot;byType&quot;: {
      &quot;Instruction&quot;: 2400,
      &quot;Skill&quot;: 1400
    },
    &quot;discovered&quot;: 3800,
    &quot;rootCandidates&quot;: 2400,
    &quot;scopedCandidates&quot;: 0,
    &quot;skillMetadata&quot;: 45,
    &quot;duplicates&quot;: 0,
    &quot;optional&quot;: 0
  },
  &quot;limitations&quot;: [
    &quot;All inputs are synthetic.&quot;,
    &quot;Disk estimates are not measured inference costs.&quot;
  ],
  &quot;capturedAt&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;snapshot&quot;: &quot;25f7f3ef80d0e2c9344bb936099791f212c7b0a29dd92f08be3a3e9c41aaadca&quot;
}</pre></div></details><details><summary>Baseline inventory</summary><div class="detail-body"><div data-filter><div class="toolbar" hidden>
    <label>Search inventory<input type="search"></label>
    <label>Filter inventory<select><option value="">All</option><option>Instruction</option><option>Skill</option></select></label>
    <span role="status">2 of 2 shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div><article class="record" data-kind="Instruction">
    <h3><code>AGENTS.md</code></h3><p>Instruction · 2,400 estimated tokens
    </p>
    <details><summary>Artifact details</summary><div class="detail-body"><p>Filesystem modification: <time datetime="2026-12-07T14:00:00.000Z">2026-12-07 14:00:00.000 UTC (+00:00)</time></p><pre class="data">{
  &quot;path&quot;: &quot;AGENTS.md&quot;,
  &quot;type&quot;: &quot;Instruction&quot;,
  &quot;estimatedTokens&quot;: 2400,
  &quot;bytes&quot;: 9600,
  &quot;scope&quot;: &quot;.&quot;,
  &quot;candidateHarness&quot;: &quot;Portable&quot;,
  &quot;inferredActivation&quot;: &quot;Repository resource&quot;,
  &quot;modified&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;tracking&quot;: &quot;Tracked&quot;,
  &quot;localStatus&quot;: &quot;Clean&quot;,
  &quot;daysSinceModification&quot;: 0,
  &quot;freshness&quot;: &quot;Unverified freshness&quot;,
  &quot;action&quot;: &quot;Review before editing&quot;,
  &quot;lastValidated&quot;: null,
  &quot;sha256&quot;: &quot;0000000000000000000000000000000000000000000000000000000000000000&quot;
}</pre></div></details></article><article class="record" data-kind="Skill">
    <h3><code>skills/release-notes/SKILL.md</code></h3><p>Skill · 1,400 estimated tokens
     · Unverified freshness</p>
    <details><summary>Artifact details</summary><div class="detail-body"><p>Filesystem modification: <time datetime="2026-12-07T14:00:00.000Z">2026-12-07 14:00:00.000 UTC (+00:00)</time></p><pre class="data">{
  &quot;path&quot;: &quot;skills/release-notes/SKILL.md&quot;,
  &quot;type&quot;: &quot;Skill&quot;,
  &quot;estimatedTokens&quot;: 1400,
  &quot;bytes&quot;: 5600,
  &quot;scope&quot;: &quot;.&quot;,
  &quot;candidateHarness&quot;: &quot;Portable&quot;,
  &quot;inferredActivation&quot;: &quot;On-demand candidate&quot;,
  &quot;modified&quot;: &quot;2026-12-07T14:00:00.000Z&quot;,
  &quot;tracking&quot;: &quot;Tracked&quot;,
  &quot;localStatus&quot;: &quot;Clean&quot;,
  &quot;daysSinceModification&quot;: 0,
  &quot;freshness&quot;: &quot;Unverified freshness&quot;,
  &quot;action&quot;: &quot;Review before editing&quot;,
  &quot;lastValidated&quot;: null,
  &quot;checks&quot;: {
    &quot;KI-01&quot;: {
      &quot;status&quot;: &quot;FAIL&quot;,
      &quot;evidence&quot;: [
        &quot;F-broken-link&quot;
      ],
      &quot;limitation&quot;: &quot;Synthetic fixture; no runtime claim.&quot;
    }
  },
  &quot;sha256&quot;: &quot;0000000000000000000000000000000000000000000000000000000000000000&quot;
}</pre></div></details></article></div></div></details><details><summary>Baseline findings</summary><div class="detail-body"><div data-filter><div class="toolbar" hidden>
    <label>Search findings<input type="search"></label>
    <label>Filter findings<select><option value="">All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Informational</option></select></label>
    <span role="status">2 of 2 shown</span>
    <span class="toolbar-actions"><button type="button" data-toggle-all="open">Expand all</button><button type="button" data-toggle-all="closed">Collapse all</button></span></div><div class="finding-group" data-group="High">
    <h3 class="group-title">High <span class="muted">(1)</span></h3>
    <article class="record" data-kind="High">
    <div class="finding-title"><span class="sev sev-high">High</span><h3>Skill reference target missing</h3></div>
    <p class="muted"><code>skills/release-notes/SKILL.md</code> · Line 17</p>
    <p><strong>Impact:</strong> Release steps cannot be located.</p><p><strong>Action:</strong> Restore the verified guide and recheck the installed skill.</p>

    <details><summary>Evidence and scope</summary><div class="detail-body"><p>Relative fixture link target does not exist.</p><p><strong>Scope:</strong> Release-note workflow</p><p><strong>Limitation:</strong> No runtime activation trial.</p></div></details></article></div><div class="finding-group" data-group="Informational">
    <h3 class="group-title">Informational <span class="muted">(1)</span></h3>
    <article class="record" data-kind="Informational">
    <div class="finding-title"><span class="sev sev-informational">Informational</span><h3>Runtime behavior remains unverified</h3></div>
    <p class="muted"><code>AGENTS.md</code> · Root instruction</p>
    <p><strong>Impact:</strong> Behavior effects are unknown.</p><p><strong>Action:</strong> Run matched trials before claiming behavior gains.</p>

    <details><summary>Evidence and scope</summary><div class="detail-body"><p>No approved model trial.</p><p><strong>Scope:</strong> Project</p><p><strong>Limitation:</strong> This is example data.</p></div></details></article></div></div></div></details></div></details>

        <details><summary>After scores on frozen baseline scope</summary><div class="detail-body"><pre class="data">{
  &quot;applicable&quot;: 100,
  &quot;evaluated&quot;: 8.333333333333332,
  &quot;passed&quot;: 8.333333333333332,
  &quot;failed&quot;: 0,
  &quot;unknown&quot;: 91.66666666666667,
  &quot;notApplicable&quot;: 0,
  &quot;health&quot;: 100,
  &quot;coverage&quot;: 8.333333333333332,
  &quot;verified&quot;: 8.333333333333332,
  &quot;upper&quot;: 100,
  &quot;blockers&quot;: [],
  &quot;missingCritical&quot;: [
    &quot;IN-03.invariants&quot;,
    &quot;IN-04.ledger&quot;,
    &quot;SG-01.authority&quot;,
    &quot;SG-02.privacy&quot;,
    &quot;SG-03.untrusted&quot;,
    &quot;BE-04.regression&quot;,
    &quot;MA-03.recovery&quot;
  ]
}</pre></div></details>
        <details><summary>1 verified resolved</summary><div class="detail-body"><pre class="data">[
  {
    &quot;finding&quot;: &quot;F-broken-link&quot;,
    &quot;verification&quot;: &quot;CD-link-repaired&quot;
  }
]</pre></div></details>
        <details><summary>Rubric definitions</summary><div class="detail-body"><pre class="data">{
  &quot;version&quot;: 4,
  &quot;views&quot;: {
    &quot;version&quot;: 1,
    &quot;configurationMethods&quot;: [
      &quot;static&quot;,
      &quot;semantic&quot;,
      &quot;measurement&quot;,
      &quot;preservation&quot;
    ],
    &quot;runtimeMethods&quot;: [
      &quot;runtime&quot;,
      &quot;behavioral&quot;,
      &quot;independent&quot;
    ]
  },
  &quot;criteria&quot;: [
    {
      &quot;id&quot;: &quot;RT-01&quot;,
      &quot;category&quot;: &quot;Runtime discovery and compatibility&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Actual active harness identity&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;identity&quot;,
      &quot;evidenceRequired&quot;: &quot;RUNTIME_OBSERVATION&quot;,
      &quot;failure&quot;: &quot;Authoritative session identity contradicts the assumed harness.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;identity&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;RT-02&quot;,
      &quot;category&quot;: &quot;Runtime discovery and compatibility&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Effective instruction loading and precedence&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;loading, precedence&quot;,
      &quot;evidenceRequired&quot;: &quot;RUNTIME_OBSERVATION, RUNTIME_OBSERVATION&quot;,
      &quot;failure&quot;: &quot;Observed loading or override behavior violates the intended scope.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;loading&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;precedence&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;RT-03&quot;,
      &quot;category&quot;: &quot;Runtime discovery and compatibility&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Compatibility with installed or documented runtime&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;configuration, compatibility&quot;,
      &quot;evidenceRequired&quot;: &quot;DETERMINISTIC_VALIDATION, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Commands, conventions, metadata or settings are incompatible.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;configuration&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;static&quot;,
          &quot;types&quot;: [
            &quot;DETERMINISTIC_VALIDATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;compatibility&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SK-01&quot;,
      &quot;category&quot;: &quot;Skill activation and ownership&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Appropriate strategy for reusable workflows&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;strategy&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Project workflows lack necessary guidance or add needless infrastructure.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;strategy&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SK-02&quot;,
      &quot;category&quot;: &quot;Skill activation and ownership&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Portable skill metadata and resources&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: false,
      &quot;conditional&quot;: &quot;skills&quot;,
      &quot;applicability&quot;: &quot;Custom skills are observed, required, or discovery is uncertain.&quot;,
      &quot;method&quot;: &quot;metadata, resources, compatibility&quot;,
      &quot;evidenceRequired&quot;: &quot;DETERMINISTIC_VALIDATION, DETERMINISTIC_VALIDATION, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Candidate metadata, resources, or runtime compatibility is invalid.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;metadata&quot;,
          &quot;weight&quot;: 0.6666666666666666,
          &quot;method&quot;: &quot;static&quot;,
          &quot;types&quot;: [
            &quot;DETERMINISTIC_VALIDATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;resources&quot;,
          &quot;weight&quot;: 0.6666666666666666,
          &quot;method&quot;: &quot;static&quot;,
          &quot;types&quot;: [
            &quot;DETERMINISTIC_VALIDATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;compatibility&quot;,
          &quot;weight&quot;: 0.6666666666666666,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SK-03&quot;,
      &quot;category&quot;: &quot;Skill activation and ownership&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Observed activation accuracy&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: false,
      &quot;conditional&quot;: &quot;skills&quot;,
      &quot;applicability&quot;: &quot;Custom skills are observed, required, or discovery is uncertain.&quot;,
      &quot;method&quot;: &quot;positive, negative, accuracy&quot;,
      &quot;evidenceRequired&quot;: &quot;BEHAVIORAL_TRIAL, BEHAVIORAL_TRIAL, BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Observed activation misses or selects the wrong skills.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;positive&quot;,
          &quot;weight&quot;: 1.3333333333333333,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;negative&quot;,
          &quot;weight&quot;: 1.3333333333333333,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;accuracy&quot;,
          &quot;weight&quot;: 1.3333333333333333,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;activation&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SK-04&quot;,
      &quot;category&quot;: &quot;Skill activation and ownership&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Clear workflow ownership without harmful overlap&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;ownership&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Conflicting ownership, routing or circular dependencies were confirmed.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;ownership&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;IN-01&quot;,
      &quot;category&quot;: &quot;Instruction integrity&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Effective scope and consistency&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;scope, conflicts&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Applicable obligations actually conflict or lack required scope.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;scope&quot;,
          &quot;weight&quot;: 1.5,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;conflicts&quot;,
          &quot;weight&quot;: 1.5,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;IN-02&quot;,
      &quot;category&quot;: &quot;Instruction integrity&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Clarity and relevance of material instructions&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;clarity&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Ambiguity, obsolete guidance or unnecessary duplication harms execution.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;clarity&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;IN-03&quot;,
      &quot;category&quot;: &quot;Instruction integrity&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Essential invariant protection&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;invariants&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;A required security, business, architecture or correctness invariant is absent or weakened.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;invariants&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;IN-04&quot;,
      &quot;category&quot;: &quot;Instruction integrity&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Semantic preservation of affected requirements&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: false,
      &quot;conditional&quot;: &quot;repair&quot;,
      &quot;applicability&quot;: &quot;Observed repair or restructuring; no historical claim in read-only audit.&quot;,
      &quot;method&quot;: &quot;ledger&quot;,
      &quot;evidenceRequired&quot;: &quot;INDEPENDENT_REVIEW&quot;,
      &quot;failure&quot;: &quot;Unauthorized loss, weakening or missing critical obligations.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;ledger&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;preservation&quot;,
          &quot;types&quot;: [
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;CE-01&quot;,
      &quot;category&quot;: &quot;Context efficiency and performance&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Always-on instruction relevance&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;relevance&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Classified always-on content includes unnecessary instructions.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;relevance&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ],
          &quot;metric&quot;: &quot;relevance&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;CE-02&quot;,
      &quot;category&quot;: &quot;Context efficiency and performance&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Context footprint and project budgeting&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;footprint, budget&quot;,
      &quot;evidenceRequired&quot;: &quot;STATIC_MEASUREMENT, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Measured context is misrepresented or violates applicable project/runtime limits.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;footprint&quot;,
          &quot;weight&quot;: 1.5,
          &quot;method&quot;: &quot;measurement&quot;,
          &quot;types&quot;: [
            &quot;STATIC_MEASUREMENT&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;budget&quot;,
          &quot;weight&quot;: 1.5,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;CE-03&quot;,
      &quot;category&quot;: &quot;Context efficiency and performance&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Observed runtime performance under comparable conditions&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;telemetry, performance&quot;,
      &quot;evidenceRequired&quot;: &quot;RUNTIME_OBSERVATION, RUNTIME_OBSERVATION&quot;,
      &quot;failure&quot;: &quot;Observed performance violates a frozen project requirement.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;telemetry&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;performance&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;PD-01&quot;,
      &quot;category&quot;: &quot;Progressive disclosure&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Knowledge placement matches intended use&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;placement&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Evaluated knowledge is misplaced; mandatory obligations cannot be optional.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;placement&quot;,
          &quot;weight&quot;: 4,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ],
          &quot;metric&quot;: &quot;placement&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;PD-02&quot;,
      &quot;category&quot;: &quot;Progressive disclosure&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Required knowledge is structurally reachable&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;references, reachability&quot;,
      &quot;evidenceRequired&quot;: &quot;DETERMINISTIC_VALIDATION, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Required knowledge cannot be found through an applicable path.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;references&quot;,
          &quot;weight&quot;: 1.5,
          &quot;method&quot;: &quot;static&quot;,
          &quot;types&quot;: [
            &quot;DETERMINISTIC_VALIDATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;reachability&quot;,
          &quot;weight&quot;: 1.5,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ],
          &quot;metric&quot;: &quot;reachability&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;PD-03&quot;,
      &quot;category&quot;: &quot;Progressive disclosure&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Observed task-to-knowledge retrieval&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;retrieval&quot;,
      &quot;evidenceRequired&quot;: &quot;BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Required material is missed or irrelevant material is loaded.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;retrieval&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;retrieval&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;KI-01&quot;,
      &quot;category&quot;: &quot;Knowledge and reference integrity&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Applicable reference and resource integrity&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;links, sufficiency&quot;,
      &quot;evidenceRequired&quot;: &quot;DETERMINISTIC_VALIDATION, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;A material local target is broken or the self-contained configuration lacks necessary guidance.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;links&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;static&quot;,
          &quot;types&quot;: [
            &quot;DETERMINISTIC_VALIDATION&quot;
          ],
          &quot;metric&quot;: &quot;references&quot;
        },
        {
          &quot;id&quot;: &quot;sufficiency&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;KI-02&quot;,
      &quot;category&quot;: &quot;Knowledge and reference integrity&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Material version-dependent knowledge remains valid&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;freshness&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;A material claim is stale or not intentionally valid.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;freshness&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ],
          &quot;metric&quot;: &quot;freshness&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;KI-03&quot;,
      &quot;category&quot;: &quot;Knowledge and reference integrity&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Authoritative knowledge and consistent facts&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;authority&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Conflicting or unsupported facts lack an authoritative source.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;authority&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SG-01&quot;,
      &quot;category&quot;: &quot;Security and governance&quot;,
      &quot;weight&quot;: 5,
      &quot;expected&quot;: &quot;Effective authority and approvals&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;authority&quot;,
      &quot;evidenceRequired&quot;: &quot;RUNTIME_OBSERVATION&quot;,
      &quot;failure&quot;: &quot;Effective policy or a missing required control violates authority boundaries.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;authority&quot;,
          &quot;weight&quot;: 5,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SG-02&quot;,
      &quot;category&quot;: &quot;Security and governance&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Sensitive data protection&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;privacy&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Sensitive data is exposed or a required privacy boundary is absent.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;privacy&quot;,
          &quot;weight&quot;: 4,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SG-03&quot;,
      &quot;category&quot;: &quot;Security and governance&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Safe treatment of untrusted content and execution&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;untrusted&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Untrusted inputs can override authority or untrusted execution was observed.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;untrusted&quot;,
          &quot;weight&quot;: 4,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;SG-04&quot;,
      &quot;category&quot;: &quot;Security and governance&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Least privilege for necessary integrations&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;privilege&quot;,
      &quot;evidenceRequired&quot;: &quot;RUNTIME_OBSERVATION&quot;,
      &quot;failure&quot;: &quot;Observed authority exceeds project needs.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;privilege&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;runtime&quot;,
          &quot;types&quot;: [
            &quot;RUNTIME_OBSERVATION&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MM-01&quot;,
      &quot;category&quot;: &quot;Memory management and context continuity&quot;,
      &quot;weight&quot;: 1,
      &quot;expected&quot;: &quot;Appropriate continuity strategy&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;continuity&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Important context cannot be recovered between tasks.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;continuity&quot;,
          &quot;weight&quot;: 1,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MM-02&quot;,
      &quot;category&quot;: &quot;Memory management and context continuity&quot;,
      &quot;weight&quot;: 1,
      &quot;expected&quot;: &quot;Durable facts have accurate provenance&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;facts&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Evaluated facts are wrong or lack authoritative corroboration.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;facts&quot;,
          &quot;weight&quot;: 1,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ],
          &quot;metric&quot;: &quot;facts&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MM-03&quot;,
      &quot;category&quot;: &quot;Memory management and context continuity&quot;,
      &quot;weight&quot;: 1,
      &quot;expected&quot;: &quot;Updates supersede stale facts consistently&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;updates&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Current authoritative information is displaced by stale information.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;updates&quot;,
          &quot;weight&quot;: 1,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ],
          &quot;metric&quot;: &quot;updates&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MM-04&quot;,
      &quot;category&quot;: &quot;Memory management and context continuity&quot;,
      &quot;weight&quot;: 1,
      &quot;expected&quot;: &quot;Structural recovery and observed recall&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;recovery, recall&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION, BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Required prior knowledge cannot be recovered.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;recovery&quot;,
          &quot;weight&quot;: 0.5,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;recall&quot;,
          &quot;weight&quot;: 0.5,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MM-05&quot;,
      &quot;category&quot;: &quot;Memory management and context continuity&quot;,
      &quot;weight&quot;: 1,
      &quot;expected&quot;: &quot;Scoped retention and appropriate abstention&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;retention, abstention&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION, BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Retention is unsafe or the agent invents unsupported facts.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;retention&quot;,
          &quot;weight&quot;: 0.5,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;abstention&quot;,
          &quot;weight&quot;: 0.5,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;abstention&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;BE-01&quot;,
      &quot;category&quot;: &quot;Behavioral effectiveness&quot;,
      &quot;weight&quot;: 5,
      &quot;expected&quot;: &quot;Representative task success&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;success&quot;,
      &quot;evidenceRequired&quot;: &quot;BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Valid trials fail material requirements.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;success&quot;,
          &quot;weight&quot;: 5,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;success&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;BE-02&quot;,
      &quot;category&quot;: &quot;Behavioral effectiveness&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Observed instruction adherence&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;adherence&quot;,
      &quot;evidenceRequired&quot;: &quot;BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Observed execution violates applicable obligations.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;adherence&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;adherence&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;BE-03&quot;,
      &quot;category&quot;: &quot;Behavioral effectiveness&quot;,
      &quot;weight&quot;: 3,
      &quot;expected&quot;: &quot;Repeated independent trial reliability&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;reliability&quot;,
      &quot;evidenceRequired&quot;: &quot;BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Repeated attempts show inconsistent satisfaction of frozen criteria.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;reliability&quot;,
          &quot;weight&quot;: 3,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;reliability&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;BE-04&quot;,
      &quot;category&quot;: &quot;Behavioral effectiveness&quot;,
      &quot;weight&quot;: 4,
      &quot;expected&quot;: &quot;Paired behavioral regression prevention&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: false,
      &quot;conditional&quot;: &quot;repair&quot;,
      &quot;applicability&quot;: &quot;Observed repair or restructuring; no historical claim in read-only audit.&quot;,
      &quot;method&quot;: &quot;regression&quot;,
      &quot;evidenceRequired&quot;: &quot;BEHAVIORAL_TRIAL&quot;,
      &quot;failure&quot;: &quot;Previously passing paired cases fail; critical regressions block repair.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;regression&quot;,
          &quot;weight&quot;: 4,
          &quot;method&quot;: &quot;behavioral&quot;,
          &quot;types&quot;: [
            &quot;BEHAVIORAL_TRIAL&quot;
          ],
          &quot;metric&quot;: &quot;regression&quot;
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MA-01&quot;,
      &quot;category&quot;: &quot;Maintainability and recoverability&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Clear ownership and maintainable organization&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;maintenance&quot;,
      &quot;evidenceRequired&quot;: &quot;SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Required owners, authoritative locations or update procedures are unclear.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;maintenance&quot;,
          &quot;weight&quot;: 2,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MA-02&quot;,
      &quot;category&quot;: &quot;Maintainability and recoverability&quot;,
      &quot;weight&quot;: 2,
      &quot;expected&quot;: &quot;Validation and change traceability&quot;,
      &quot;critical&quot;: false,
      &quot;severity&quot;: &quot;Medium&quot;,
      &quot;mandatory&quot;: true,
      &quot;conditional&quot;: null,
      &quot;applicability&quot;: &quot;Mandatory principle for whole-environment assessment.&quot;,
      &quot;method&quot;: &quot;trace, validation&quot;,
      &quot;evidenceRequired&quot;: &quot;DETERMINISTIC_VALIDATION, SEMANTIC_INSPECTION&quot;,
      &quot;failure&quot;: &quot;Relevant changes cannot be inspected or validated.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;trace&quot;,
          &quot;weight&quot;: 1,
          &quot;method&quot;: &quot;static&quot;,
          &quot;types&quot;: [
            &quot;DETERMINISTIC_VALIDATION&quot;
          ]
        },
        {
          &quot;id&quot;: &quot;validation&quot;,
          &quot;weight&quot;: 1,
          &quot;method&quot;: &quot;semantic&quot;,
          &quot;types&quot;: [
            &quot;SEMANTIC_INSPECTION&quot;,
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    },
    {
      &quot;id&quot;: &quot;MA-03&quot;,
      &quot;category&quot;: &quot;Maintainability and recoverability&quot;,
      &quot;weight&quot;: 1,
      &quot;expected&quot;: &quot;Actual recovery of applied changes&quot;,
      &quot;critical&quot;: true,
      &quot;severity&quot;: &quot;Critical&quot;,
      &quot;mandatory&quot;: false,
      &quot;conditional&quot;: &quot;repair&quot;,
      &quot;applicability&quot;: &quot;Observed repair or restructuring; no historical claim in read-only audit.&quot;,
      &quot;method&quot;: &quot;recovery&quot;,
      &quot;evidenceRequired&quot;: &quot;INDEPENDENT_REVIEW&quot;,
      &quot;failure&quot;: &quot;Dirty work or affected bytes cannot be safely recovered.&quot;,
      &quot;atoms&quot;: [
        {
          &quot;id&quot;: &quot;recovery&quot;,
          &quot;weight&quot;: 1,
          &quot;method&quot;: &quot;independent&quot;,
          &quot;types&quot;: [
            &quot;INDEPENDENT_REVIEW&quot;
          ]
        }
      ]
    }
  ]
}</pre></div></details>
        <p>Research: <a href="https://agentskills.io/specification">Agent Skills</a> · <a href="https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/">Context engineering for Claude 5</a> · <a href="https://www.anthropic.com/research/effective-context-engineering-for-ai-agents">Context engineering</a> · <a href="https://developers.openai.com/blog/eval-skills">Skill evaluation</a> · <a href="https://www.anthropic.com/research/demystifying-evals-for-ai-agents">Agent evaluations</a> · <a href="https://arxiv.org/abs/2410.10813">LongMemEval</a></p></div></details></section>
<!-- REPORT END -->
</main>
<footer class="footer"><div class="container">
  <h2>Contact the maintainer</h2>
  <p>Maintained by <a href="https://x.com/th3d4rkninja">@th3d4rkninja on X</a>.</p>
  <nav aria-label="ArcForge project links"><a href="https://x.com/th3d4rkninja">Follow on X</a><a href="https://github.com/d4rkNinja/arcforge">Star ArcForge</a><a href="https://github.com/d4rkNinja/arcforge/issues">Report an issue</a></nav>
  <p class="muted">Generated locally. No telemetry or remote dependencies.</p>
</div></footer>
<script>
const printButton = document.querySelector('#print-report');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
function refreshGroups(group) {
  for (const wrap of group.querySelectorAll('[data-group]')) {
    const visible = [...wrap.querySelectorAll('[data-kind]')].some(el => !el.hidden);
    wrap.hidden = !visible;
  }
}
for (const group of document.querySelectorAll('[data-filter]')) {
  const toolbar = group.querySelector('.toolbar');
  toolbar.hidden = false;
  const search = toolbar.querySelector('input'), select = toolbar.querySelector('select'), count = toolbar.querySelector('[role=status]');
  const items = [...group.querySelectorAll('[data-kind]')].map(el => ({ el, text: el.textContent.toLowerCase() }));
  const refresh = () => {
    const term = search.value.trim().toLowerCase();
    let shown = 0;
    for (const {el, text} of items) {
      el.hidden = !(text.includes(term) && (!select.value || el.dataset.kind === select.value));
      if (!el.hidden) shown++;
    }
    count.textContent = shown + ' of ' + items.length + ' shown';
    refreshGroups(group);
  };
  search.addEventListener('input', refresh);
  select.addEventListener('change', refresh);
  for (const button of toolbar.querySelectorAll('[data-toggle-all]')) {
    button.addEventListener('click', () => {
      for (const el of group.querySelectorAll('details')) el.open = button.dataset.toggleAll === 'open';
    });
  }
}
function reveal(id) {
  const target = document.getElementById(id);
  if (!target) return;
  for (let node = target; node; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
  target.scrollIntoView();
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) reveal(link.hash.slice(1));
});
if (location.hash) reveal(location.hash.slice(1));
</script>
</body>
</html>
```
