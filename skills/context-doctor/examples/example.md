# ArcForge Context Doctor: complete HTML example

This generated example uses synthetic data. To render your own validated assessment, use the [report workflow](../references/report-generation.md). Do not edit this example directly.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-U56veHXSzF9ndy6QdzKbkihi48OEVlwrBIQyVF/NzV8='; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>ArcForge Context Doctor | Agent environment health report</title>
<style>
:root{
  color-scheme:light;
  --bg:#ededed;--surface:#fafafa;--surface-2:#e6e6e6;--border:#d1d1d1;--text:#181818;--muted:#515151;
  --accent:#235995;--warning:#824900;--danger:#a12d29;--neutral:#737373;--on-strong:#fafafa;
  --serif:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;
  --sans:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;
  --mono:ui-monospace,SFMono-Regular,Consolas,monospace;
}
html[data-theme=dark]{
  color-scheme:dark;
  --bg:#080808;--surface:#151515;--surface-2:#202020;--border:#363636;--text:#f0f0f0;--muted:#b8b8b8;
  --accent:#9bc7ff;--warning:#f0be78;--danger:#ffaaa4;--neutral:#969696;--on-strong:#151515;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.6 var(--sans);overflow-wrap:anywhere}
.container{width:min(1160px,calc(100% - 56px));margin:auto}
.topbar,.footer{background:var(--surface);border-bottom:1px solid var(--border)}
.topbar{position:sticky;top:0;z-index:3}
.skip-link{position:fixed;top:8px;left:12px;padding:8px 12px;background:var(--surface);z-index:4;transform:translateY(-160%)}
.skip-link:focus{transform:none}
.topbar-inner,.row,.actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.topbar-inner{justify-content:space-between;padding-block:11px}
.logo{display:grid;place-items:center;width:36px;height:36px;border-radius:9px;color:var(--on-strong);background:var(--text)}
.eyebrow{font-size:.75rem;font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
h1,h2,h3,p{margin:0}
h1,h2,h3,h4{text-wrap:balance;line-height:1.25}
h1{font:500 clamp(2.5rem,5.7vw,4.5rem)/1.04 var(--serif);letter-spacing:-.035em;margin:6px 0 12px;max-width:24ch}
h2{font:500 clamp(1.85rem,3.4vw,2.65rem)/1.15 var(--serif);letter-spacing:-.025em}
h3{font-size:1.0625rem;letter-spacing:-.01em}
p+p{margin-top:.5em}
a{color:var(--accent);text-underline-offset:.2em}
.muted,.metadata{color:var(--muted)} .mono,code{font-family:var(--mono)} .small{font-size:12px}
.hero{padding:clamp(32px,6vw,68px) 0 0}.hero-heading{display:flex;justify-content:space-between;align-items:start;flex-wrap:wrap;gap:8px 16px}
.hero-subtitle{font:400 clamp(1.125rem,2.2vw,1.35rem)/1.45 var(--serif);color:var(--muted);max-width:48rem}
.report-status{background:var(--surface-2);color:var(--text);border-radius:99px;padding:5px 11px;font-size:.8125rem;font-weight:600}
.metadata{display:flex;flex-wrap:wrap;gap:5px 20px;margin-top:20px;font-size:.8125rem}
.notice{background:var(--surface-2);border-left:3px solid var(--warning);padding:10px 14px;margin-top:14px}
.section-nav{margin-top:28px;padding:12px 0;border-block:1px solid var(--border)}
.section-nav>.eyebrow{display:block;margin-bottom:6px}
.section-nav ul{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:0;list-style:none}
.section-nav a{display:block;padding:6px 11px;border-radius:99px;text-decoration:none;color:var(--muted);font-size:.875rem;font-weight:600}
.section-nav a:hover,.section-nav a[aria-current]{background:var(--surface);color:var(--text)}
.section-nav a[aria-current]{box-shadow:inset 0 0 0 1px var(--border)}
section{margin:clamp(36px,5vw,56px) 0;scroll-margin-top:76px}
.finding[id],tr[id]{scroll-margin-top:76px}
.section-heading{margin-bottom:18px}
.section-heading>.eyebrow{margin-bottom:4px}
.section-heading>p,.panel>h3+p{margin-top:4px}
.panel{padding:clamp(16px,2.4vw,28px);background:var(--surface);border:1px solid var(--border);border-radius:12px;min-width:0}
.panel+.panel{margin-top:12px}
.two-column>.panel{margin-top:0}
.two-column{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.metrics{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:var(--border);border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-top:14px}
.metric{background:var(--surface);padding:13px 15px}.metric span{color:var(--muted);font-size:13px}.metric strong{display:block;font:500 30px/1.2 var(--serif);font-variant-numeric:tabular-nums}
.health-panel{background:var(--surface-2);--health-track:var(--border)}
.score-comparison{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;text-align:center;padding:16px 0}
.score-comparison.is-comparison{grid-template-columns:repeat(auto-fit,minmax(min(100%,188px),1fr))}
.score-phase .muted{font-size:.8125rem}
.gauge{display:grid;place-items:center;width:188px;max-width:100%;aspect-ratio:1;margin:0 auto 10px;border-radius:50%;background:conic-gradient(var(--ring) var(--coverage),var(--border) 0);--ring:var(--accent);break-inside:avoid}
.gauge-before{--ring:var(--neutral)}
.gauge.limited{--ring:var(--warning)}
.gauge.blocked{--ring:var(--danger)}
.gauge-inner{display:grid;align-content:center;justify-items:center;gap:5px;width:94%;aspect-ratio:1;border-radius:50%;background:var(--surface-2);color:var(--text);text-align:center;font-size:.75rem;line-height:1.2}
.gauge-phase{color:var(--muted);font-size:.625rem;font-weight:700;text-transform:uppercase;letter-spacing:.12em}
.gauge-score,.gauge-evidence{display:grid;justify-items:center;gap:2px}
.gauge-score>span,.gauge-evidence>span{color:var(--muted)}
.gauge strong{font:500 2.35rem/1 var(--serif);font-variant-numeric:tabular-nums}
.gauge small{color:var(--muted);font:600 .75rem/1 var(--sans);margin-left:3px}
.gauge-evidence{border-top:1px solid var(--border);padding-top:4px}
.gauge-evidence b{font-size:1rem;font-variant-numeric:tabular-nums}
.gauge-note{color:var(--warning);font-weight:650}
.gauge.unavailable .gauge-note{color:var(--muted)}
.gauge-blocker{color:var(--danger);font-weight:700}
.skill-gauges{display:flex;flex-wrap:wrap;gap:8px 12px}
.skill-gauges .gauge{margin:0}
.artifact-summary>div:has(.skill-gauges){grid-column:1/-1}
.health-summary{display:flex;align-items:center;justify-content:space-between;gap:6px 16px;flex-wrap:wrap;border-top:1px solid var(--health-track);padding-top:12px;font-size:.8125rem}
.health-summary .eyebrow{display:block;font-size:10px}
.health-verdict{margin-top:12px;font-size:.875rem}
.headline-number{font:500 clamp(24px,3.5vw,38px)/1.2 var(--serif);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.footprint-panel{display:flex;flex-direction:column;gap:8px}
.footprint-heading,.footprint-headline,.footprint-label{display:flex;justify-content:space-between;align-items:baseline;gap:5px 10px;flex-wrap:wrap}
.footprint-headline{justify-content:start;color:var(--accent);font-size:12px}
.footprint-label,.footprint-notes{font-size:.8125rem}
.footprint-notes{margin-top:auto;padding-top:9px;border-top:1px solid var(--border)}
.footprint-phase.baseline-bar .bars i{background:var(--neutral)}
.dimension{padding:8px 0;border-bottom:1px solid var(--border)}.dimension:last-child{border-bottom:0}
.dimension-intro{display:flex;justify-content:space-between;align-items:start;gap:12px 24px;flex-wrap:wrap;padding-bottom:16px}
.dimension-legend{display:flex;flex-wrap:wrap;gap:7px 16px;list-style:none;padding:0;margin:0;font-size:12px}
.dimension-legend li{display:flex;align-items:center;gap:6px}
.dimension-legend li::before{content:"";display:block;width:8px;height:8px;border-radius:2px;background:currentColor}
.dimension-line{display:grid;grid-template-columns:minmax(165px,1fr) minmax(0,3fr);gap:12px 24px;align-items:center;border-top:1px solid var(--border);padding:13px 0}
.dimension-line:last-child{padding-bottom:0}
.dimension-title{min-width:0}
.weight-label{display:block;font:11px var(--mono);color:var(--muted);margin-bottom:3px}
.dimension-phases{min-width:0;display:grid;gap:8px}
.dimension-phases.is-paired{grid-template-columns:repeat(2,minmax(0,1fr))}
.dimension-phase{min-width:0;background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:9px 11px}
.dimension-values,.dimension-readout{display:flex;align-items:baseline;justify-content:space-between;gap:3px 12px;flex-wrap:wrap}
.dimension-values strong{font-size:13px}.dimension-values .eyebrow{font-size:10px}
.dimension-readout{font-size:11px;color:var(--muted)}
.distribution{margin-top:12px}
.distribution-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px 16px;margin-top:10px}
.distribution-cell{min-width:0;border-top:1px solid var(--border);padding-top:6px;font-size:12px}
.distribution-cell h3{font-size:13px}
.bars{display:flex;height:7px;margin:4px 0 8px;border-radius:3px;overflow:hidden;background:var(--surface-2)}
.bars i:nth-child(1){background:var(--accent)}.bars i:nth-child(2){background:var(--danger)}.bars i:nth-child(3){background:var(--neutral)}
.finding-bars i:first-child{background:var(--warning)}.finding-bars i:nth-child(2){background:var(--accent)}
.pass,.add{color:var(--accent)}.fail,.remove{color:var(--danger)}.warn{color:var(--warning)}
.status{display:inline-block;border:1px solid currentColor;border-radius:99px;padding:2px 7px;font:600 .6875rem/1.3 var(--sans);letter-spacing:.02em;white-space:nowrap}
.toolbar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:end;margin-bottom:12px;background:var(--surface-2);padding:10px 12px;border:1px solid var(--border);border-radius:8px}
.toolbar [role=status]{align-self:center;margin-inline-start:auto;font-size:12px;color:var(--muted)}
.control-label{display:block;font:10px var(--mono);text-transform:uppercase;letter-spacing:.09em;color:var(--muted);margin-bottom:5px}
.search-control{flex:1 1 210px;min-width:0;max-width:460px}.filter-control{flex:0 1 215px;min-width:0}
.search-control input,.select-shell select{width:100%;height:37px}
.search-control input::placeholder{color:var(--muted)}
.search-shell{display:block;position:relative}
.search-shell svg{position:absolute;left:10px;top:10px;width:17px;height:17px;fill:none;stroke:var(--muted);stroke-width:1.8;pointer-events:none}
.search-shell input{padding-inline-start:33px}
.select-shell{display:block;position:relative}
.select-shell select{appearance:none;padding-inline:11px 32px;border-color:var(--border);text-overflow:ellipsis}
.select-shell select:hover{border-color:var(--accent)}
.search-control input,.select-shell select{background:var(--surface)}
.select-shell select option{background:var(--surface);color:var(--text)}
.select-shell::after{content:"";position:absolute;right:13px;top:14px;width:7px;height:7px;border:solid var(--accent);border-width:0 2px 2px 0;transform:rotate(45deg);pointer-events:none}
.table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;text-align:left;font-size:.875rem}
th,td{padding:9px 10px;border-bottom:1px solid var(--border);vertical-align:top;overflow-wrap:break-word} th{background:var(--surface-2);color:var(--muted)}
td code{overflow-wrap:anywhere}
#freshness td:nth-child(3){font-variant-numeric:tabular-nums}
.snapshot-meta{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px 20px;margin:14px 0;padding:14px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2)}
.snapshot-meta>div:last-child{grid-column:1/-1}
.snapshot-meta dt{color:var(--muted);font-size:.8125rem;font-weight:650}
.snapshot-meta dd{margin:3px 0 0;font-variant-numeric:tabular-nums}
.snapshot-meta code{font-size:.875rem}
.snapshot-panel h4{font-size:.9375rem;margin:0}
.snapshot-behavior .row{gap:8px}
.snapshot-behavior p{margin-top:5px}
.snapshot-checks{border-top:1px solid var(--border);margin-top:16px;padding-top:14px}
.snapshot-checks h4{margin-bottom:8px}
.snapshot-checks th:first-child{width:26%}
.snapshot-checks th:nth-child(2){width:1%}
.cell-label{display:none}
button,input,select{font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:6px 10px;max-width:100%}
button,select,summary{cursor:pointer}button:hover{border-color:var(--accent)}:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
details{border:1px solid var(--border);border-radius:6px;margin:8px 0}summary{background:var(--surface-2);padding:8px 12px;font-weight:600}
.detail-body{padding:12px}.finding{padding:10px 0;border-bottom:1px solid var(--border)}.finding:last-child{border:0}
.artifact-list{display:grid;gap:12px}
.artifact-card{border:1px solid var(--border);border-radius:8px;padding:clamp(12px,2vw,20px)}
.artifact-card h3{text-wrap:wrap}
.artifact-card h3 code{color:var(--accent)}
.artifact-summary,.artifact-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 20px}
.artifact-summary{margin:12px 0;padding:12px 0;border-block:1px solid var(--border)}
.artifact-card dt{color:var(--muted);font-size:.8125rem;font-weight:650}
.artifact-card dd{margin:2px 0 0;font-size:.875rem;font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.artifact-card dd code{overflow-wrap:anywhere}
.artifact-card details{margin:0}
.artifact-card summary{background:transparent;color:var(--accent);padding:9px 12px;border-radius:5px}
.artifact-card details[open]>summary{background:var(--surface-2);border-radius:5px 5px 0 0}
.artifact-card .detail-body{padding:clamp(12px,2vw,18px)}
.artifact-facts dl{margin:0}
.artifact-facts dl>div+div{margin-top:8px}
.artifact-card h4{font-size:.9375rem;margin:0 0 8px}
.artifact-checks{border-top:1px solid var(--border);margin-top:16px;padding-top:12px}
.artifact-check-id{margin-inline-end:8px}
.finding h3{margin:5px 0 2px}
.evidence-fields{display:grid;gap:7px;margin:10px 0 0}
.evidence-fields>div{display:grid;grid-template-columns:minmax(100px,120px) minmax(0,1fr);gap:4px 12px}
.evidence-fields dt,.formula-grid dt{font-weight:650;font-size:.8125rem}
.evidence-fields dd,.formula-grid dd{margin:0;color:var(--muted);font-size:.875rem}
.evidence-links{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 8px;margin:5px 0;font-size:12px}
.formula-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
.formula-grid>div{border-radius:7px;padding:8px 10px;background:var(--surface-2)}
.rubric-category{margin:4px 0 18px}
.rubric-category>h3{padding:7px 10px;border-radius:6px;background:var(--surface-2)}
.criterion{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;padding:13px 4px;border-bottom:1px solid var(--border)}
.criterion:last-child{border-bottom:0}
.criterion-meta{display:flex;flex-wrap:wrap;align-items:center;gap:5px 9px;font-size:11px;color:var(--muted)}
.criterion h4{font-size:1rem;line-height:1.35;margin:5px 0 0;text-wrap:pretty}
.criterion-results{display:grid;gap:6px;align-content:start;min-width:0}
.criterion-results.is-paired{grid-template-columns:repeat(2,minmax(0,1fr))}
.criterion-result{border:1px solid var(--border);background:var(--bg);border-radius:6px;padding:7px 9px;font-size:12px}
.criterion-result h5{margin:0 0 5px;font-size:10px}
.criterion-result>.muted{margin-top:5px}
pre{font:12px/1.6 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;background:var(--bg);padding:10px;margin:0}
.footer{margin-top:32px;padding:24px 0;border-top:1px solid var(--border);border-bottom:0}
.footer-inner{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 28px}
.footer h2,.footer nav strong{display:block;font:650 1rem/1.3 var(--sans);margin:0 0 6px}
.footer ul{list-style:none;margin:0;padding:0}
.footer li+li{margin-top:4px}
.footer-note{border-top:1px solid var(--border);margin-top:18px;padding-top:12px}
.actions button{background:var(--surface);font-size:12px;min-height:34px}
.actions #print{background:var(--text);color:var(--on-strong);border-color:var(--text)}
.js-only{display:none}.interactive .js-only:not([hidden]){display:flex}
@media(max-width:820px){.two-column{grid-template-columns:minmax(0,1fr)}.metrics{grid-template-columns:repeat(3,minmax(0,1fr))}.container{width:calc(100% - 32px)}}
@media(max-width:700px){.dimension-line{grid-template-columns:minmax(0,1fr);gap:6px}.dimension-title{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.weight-label{margin:0}.distribution-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:440px){.panel{padding:12px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.hero{padding-top:24px}.table-wrap{padding-bottom:5px}.dimension-phases.is-paired{grid-template-columns:minmax(0,1fr)}.filter-control{flex:1 1 150px}.distribution-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media screen and (min-width:901px){.table-cards .skill-gauges{min-width:188px}}
@media(max-width:640px){.topbar{position:static}.topbar-inner{gap:8px}.actions{gap:5px}section,.finding[id],tr[id]{scroll-margin-top:12px}}
@media screen and (max-width:700px){.artifact-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.artifact-facts{grid-template-columns:minmax(0,1fr)}}
@media screen and (max-width:350px){.artifact-summary{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){.criterion{grid-template-columns:minmax(0,1fr)}}
@media(max-width:460px){.formula-grid{grid-template-columns:minmax(0,1fr)}.evidence-fields>div{grid-template-columns:minmax(0,1fr);gap:0}}
@media(max-width:560px){.snapshot-meta,.footer-inner{grid-template-columns:minmax(0,1fr)}}
@media screen and (max-width:700px){
  .table-wrap:not(.table-cards) table{min-width:480px}
}
@media screen and (max-width:900px){
  .table-cards thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .table-cards table,.table-cards tbody{display:block}
  .table-cards tr:not([hidden]){display:block;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;overflow:hidden}
  .table-cards tr:last-child{margin-bottom:0}
  .table-cards td{display:grid;grid-template-columns:minmax(76px,2fr) minmax(0,4fr);gap:8px;padding:7px 10px}
  .table-cards td:first-child{display:block;background:var(--surface-2);font-weight:650}
  .table-cards td:last-child{border-bottom:0}
  .table-cards td:not(:first-child) .cell-label{display:block;font:11px/1.5 var(--mono);color:var(--muted)}
  .table-cards td>div{min-width:0}
  .table-cards td:has(.skill-gauges){display:block}
  .table-cards td:has(.skill-gauges) .cell-label{margin-bottom:6px}
}
@media print{
  :root,html[data-theme]{color-scheme:light;--bg:#fff;--surface:#fff;--surface-2:#eee;--border:#ccc;--text:#111;--muted:#414141;--accent:#235995;--danger:#922020;--warning:#774d06;--neutral:#666}
  .container{width:100%}.topbar,.section-nav,.actions,.skip-link,.interactive .js-only{display:none}.table-wrap{overflow:visible}
  h2,h3,summary{break-after:avoid}tr,.finding,.dimension-line,.distribution-cell,.criterion{break-inside:avoid}body{print-color-adjust:exact}
}
</style>
</head>
<body>
<a class="skip-link" href="#overview">Skip to report</a>
<header class="topbar"><div class="container topbar-inner">
  <div class="row"><div class="logo" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 12h5l3-7 4 14 3-7h5"/></svg></div><div><strong>ArcForge Context Doctor</strong><div class="eyebrow">Agent environment diagnostics</div></div></div>
  <div class="actions js-only"><button id="theme" type="button" aria-pressed="false">Light theme</button><button id="expand" type="button">Expand all</button><button id="collapse" type="button">Collapse all</button><button id="print" type="button">Print report</button></div>
</div></header>
<main class="container">
<!-- REPORT START -->
<div class="hero"><div class="hero-heading"><div><div class="eyebrow">Workspace diagnostics · Example release workspace</div><h1>Critical evidence is incomplete.</h1></div>
    <span class="report-status">Preservation unverified</span></div>
    <p class="hero-subtitle">Diagnose your agent. Repair its context. Prove the improvement.</p><div class="metadata">
    <span>Generated: <time datetime="2026-12-07T14:20:00.000Z">2026-12-07 14:20:00.000 UTC (+00:00)</time></span>
    <span>Synthetic project fixture</span><span>Run: example-001</span><span>Harness: Example CLI</span><span>Version: 1.0 (fixture)</span><span>Model: Unknown</span><span>Intent: Repair</span></div>
    <p class="notice">Demonstration report. All project, measurement and evaluation data are synthetic.</p></div>
<nav class="section-nav" aria-label="Report sections"><span class="eyebrow">On this page</span><ul><li><a href="#overview">Overview</a></li><li><a href="#dimensions">Health dimensions</a></li><li><a href="#footprint">Context footprint</a></li><li><a href="#freshness">Skill freshness</a></li><li><a href="#inventory">File inventory</a></li><li><a href="#findings">Findings</a></li><li><a href="#conflicts">Instruction conflicts</a></li><li><a href="#preservation">Instruction preservation</a></li><li><a href="#decisions">User decisions</a></li><li><a href="#repairs">Repair ledger</a></li><li><a href="#verification">Verification</a></li><li><a href="#methodology">Methodology</a></li><li><a href="#recommendations">Recommendations</a></li></ul></nav>
<section id="overview"><div class="section-heading"><div class="eyebrow">01 / Diagnostics</div><h2>Environment at a glance</h2></div><div class="two-column"><div class="panel health-panel"><h3>Observed health</h3>
      <p class="muted">Ring shows evidence coverage. Observed health is the pass rate for evaluated checks.</p><div class="score-comparison is-comparison">
      <div class="score-phase"><div class="gauge gauge-before limited" style="--coverage:13%">
    <div class="gauge-inner"><span class="gauge-phase">Before</span>
    <span class="gauge-score"><span>Observed health</span><strong>61.5<small>/100</small></strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>13%</b></span>
    <span class="gauge-note">Limited evidence</span>
    </div></div><p class="muted">Verified passes 8.0%</p></div><div class="score-phase"><div class="gauge gauge-after limited" style="--coverage:13%">
    <div class="gauge-inner"><span class="gauge-phase">After</span>
    <span class="gauge-score"><span>Observed health</span><strong>100<small>/100</small></strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>13%</b></span>
    <span class="gauge-note">Limited evidence</span>
    </div></div><p class="muted">Verified passes 13.0%</p></div></div>
      <div class="health-summary"><div><strong class="headline-number">+38.5 pp</strong>
        <span class="eyebrow">Comparable score change</span></div><div><p class="muted">13 common criterion weight</p>
        <p class="muted">Evidence coverage change: 0.0 pp</p></div></div><p class="health-verdict"><strong>Critical evidence incomplete</strong></p></div>
      <div class="panel footprint-panel"><div class="footprint-heading"><h3>Discovered instruction footprint</h3><span class="eyebrow">Estimated tokens</span></div>
      <p class="footprint-headline"><strong class="headline-number">57.1%</strong><span>static footprint reduction</span></p>
      <div class="footprint-phase baseline-bar">
    <div class="footprint-label"><span>Before</span><strong>3,800</strong></div>
    <div class="bars " aria-hidden="true"><i style="width:100%"></i></div></div><div class="footprint-phase">
    <div class="footprint-label"><span>After</span><strong>1,630</strong></div>
    <div class="bars " aria-hidden="true"><i style="width:42.89473684210526%"></i></div></div><div class="footprint-notes"><p><strong>Always-on reduction:</strong> Unavailable</p>
      <p class="muted">Disk-based estimates do not prove runtime token or cost savings.</p>
      <p><strong>Behavioral status:</strong> UNKNOWN: No live model trials were run.</p><p><strong>Runtime evidence:</strong> Illustrative identity only.</p></div></div></div>
      <div class="metrics"><div class="metric"><span>Artifacts inventoried</span><strong>3</strong></div><div class="metric"><span>Text artifacts inspected</span><strong>0</strong></div><div class="metric"><span>Files repaired</span><strong>1</strong></div><div class="metric"><span>Open findings</span><strong>1</strong></div><div class="metric"><span>Critical blockers</span><strong>0</strong></div></div></section>
<section id="dimensions"><div class="section-heading"><div class="eyebrow">02 / Diagnostics</div><h2>Health dimensions</h2></div><div class="panel"><div class="dimension-intro"><div><h3>Weighted evidence by category</h3>
    <p class="muted">Observed health uses evaluated checks. Bar segments show how the applicable weight was assessed.</p></div>
    <ul class="dimension-legend" aria-label="Evidence legend"><li class="pass">Passed</li><li class="fail">Failed</li><li class="muted">Unknown</li></ul></div>
    <article class="dimension-line"><div class="dimension-title"><span class="weight-label">10 / 100</span><h3>Runtime discovery and compatibility</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 10 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 10 unknown weight</span><span>0.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">10 / 100</span><h3>Skill activation and ownership</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>100.0% observed</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:40%"></i><i style="width:0%"></i><i style="width:60%"></i></div>
        <div class="dimension-readout"><span>4 passed / 0 failed / 6 unknown weight</span><span>40.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>100.0% observed</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:40%"></i><i style="width:0%"></i><i style="width:60%"></i></div>
        <div class="dimension-readout"><span>4 passed / 0 failed / 6 unknown weight</span><span>40.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">10 / 100</span><h3>Instruction consistency</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 10 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 10 unknown weight</span><span>0.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">10 / 100</span><h3>Context relevance and efficiency</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>100.0% observed</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:40%"></i><i style="width:0%"></i><i style="width:60%"></i></div>
        <div class="dimension-readout"><span>4 passed / 0 failed / 6 unknown weight</span><span>40.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>100.0% observed</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:40%"></i><i style="width:0%"></i><i style="width:60%"></i></div>
        <div class="dimension-readout"><span>4 passed / 0 failed / 6 unknown weight</span><span>40.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">10 / 100</span><h3>Progressive disclosure</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 10 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 10 unknown weight</span><span>0.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">10 / 100</span><h3>Knowledge and reference integrity</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>0.0% observed</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:50%"></i><i style="width:50%"></i></div>
        <div class="dimension-readout"><span>0 passed / 5 failed / 5 unknown weight</span><span>50.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>100.0% observed</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:50%"></i><i style="width:0%"></i><i style="width:50%"></i></div>
        <div class="dimension-readout"><span>5 passed / 0 failed / 5 unknown weight</span><span>50.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">15 / 100</span><h3>Security and governance</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 15 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 15 unknown weight</span><span>0.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">5 / 100</span><h3>Memory management</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 5 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 5 unknown weight</span><span>0.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">15 / 100</span><h3>Behavioral evaluation</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 15 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 15 unknown weight</span><span>0.0% coverage</span></div></div></div></article><article class="dimension-line"><div class="dimension-title"><span class="weight-label">5 / 100</span><h3>Maintainability</h3></div>
      <div class="dimension-phases is-paired"><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">Before</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 5 unknown weight</span><span>0.0% coverage</span></div></div><div class="dimension-phase"><div class="dimension-values"><span class="eyebrow">After</span>
        <strong>Not evaluated</strong></div>
        <div class="bars " aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i><i style="width:100%"></i></div>
        <div class="dimension-readout"><span>0 passed / 0 failed / 5 unknown weight</span><span>0.0% coverage</span></div></div></div></article></div>
      <div class="distribution panel"><h3>Finding distribution</h3><p class="muted">Open counts include baseline findings without closure evidence.</p>
      <div class="distribution-grid"><div class="distribution-cell"><h3 class="fail">Critical</h3><p class="muted">0 open · 0 verified resolved</p><div class="bars finding-bars" aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i></div></div><div class="distribution-cell"><h3 class="fail">High</h3><p class="muted">0 open · 1 verified resolved</p><div class="bars finding-bars" aria-hidden="true"><i style="width:0%"></i><i style="width:50%"></i></div></div><div class="distribution-cell"><h3 class="warn">Medium</h3><p class="muted">0 open · 0 verified resolved</p><div class="bars finding-bars" aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i></div></div><div class="distribution-cell"><h3 class="muted">Low</h3><p class="muted">0 open · 0 verified resolved</p><div class="bars finding-bars" aria-hidden="true"><i style="width:0%"></i><i style="width:0%"></i></div></div><div class="distribution-cell"><h3 class="muted">Informational</h3><p class="muted">1 open · 0 verified resolved</p><div class="bars finding-bars" aria-hidden="true"><i style="width:50%"></i><i style="width:0%"></i></div></div></div></div></section>
<section id="footprint"><div class="section-heading"><div class="eyebrow">03 / Diagnostics</div><h2>Context footprint</h2></div><div class="panel"><p><strong>Before method:</strong> Synthetic static token estimate</p><p><strong>After method:</strong> Synthetic static token estimate</p><h3>Estimated discovered footprint by type</h3><div class="dimension"><h3>Instruction</h3><p class="muted">Before · 2,400 tokens</p><div class="bars " aria-hidden="true"><i style="width:63.1578947368421%"></i></div><p class="muted">After · 400 tokens</p><div class="bars " aria-hidden="true"><i style="width:10.526315789473685%"></i></div></div><div class="dimension"><h3>Reference</h3><p class="muted">Before · 0 tokens</p><div class="bars " aria-hidden="true"><i style="width:0%"></i></div><p class="muted">After · 780 tokens</p><div class="bars " aria-hidden="true"><i style="width:20.526315789473685%"></i></div></div><div class="dimension"><h3>Skill</h3><p class="muted">Before · 1,400 tokens</p><div class="bars " aria-hidden="true"><i style="width:36.8421052631579%"></i></div><p class="muted">After · 450 tokens</p><div class="bars " aria-hidden="true"><i style="width:11.842105263157896%"></i></div></div><div class="table-wrap" tabindex="0" role="region" aria-label="Measurement table"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Measurement</th><th scope="col" role="columnheader">Before</th><th scope="col" role="columnheader">After</th></tr></thead><tbody role="rowgroup"><tr><td>Total discovered</td><td>3,800</td><td>1,630</td></tr><tr><td>Root candidates</td><td>2,400</td><td>400</td></tr><tr><td>Scoped candidates</td><td>0</td><td>0</td></tr><tr><td>Always-on</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Skill metadata</td><td>45</td><td>45</td></tr><tr><td>Activated instructions</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Optional knowledge</td><td>0</td><td>780</td></tr><tr><td>Duplicate candidates</td><td>0</td><td>0</td></tr><tr><td>Observed input tokens</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Cached input tokens</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Uncached input tokens</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Output tokens</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Tool calls</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Latency (ms)</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Cost per successful task</td><td>Unavailable</td><td>Unavailable</td></tr><tr><td>Discovered · Instruction</td><td>2,400</td><td>400</td></tr><tr><td>Discovered · Reference</td><td>0</td><td>780</td></tr><tr><td>Discovered · Skill</td><td>1,400</td><td>450</td></tr></tbody></table></div></div></section>
<section id="freshness"><div class="section-heading"><div class="eyebrow">04 / Diagnostics</div><h2>Skill freshness</h2><p class="muted">Age is not proof of obsolescence.</p></div><div class="panel"><p class="muted">Review recommended: 1</p><div data-filter><div class="toolbar js-only">
  <label class="search-control"><span class="control-label">Search</span><span class="search-shell"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" aria-label="Search skills" placeholder="Search skills"></span></label>
  <label class="filter-control"><span class="control-label">Filter</span><span class="select-shell"><select aria-label="Filter skills"><option value="">All freshness states</option><option>Review recommended</option></select></span></label>
  <span role="status">1 of 1 shown</span></div><div class="table-wrap table-cards" tabindex="0" role="region" aria-label="Skill table"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Skill</th><th scope="col" role="columnheader">Last modified</th><th scope="col" role="columnheader">Age (days)</th><th scope="col" role="columnheader">Last validated</th><th scope="col" role="columnheader">Freshness</th><th scope="col" role="columnheader">Health</th><th scope="col" role="columnheader">Action</th></tr></thead><tbody role="rowgroup"><tr role="row" data-kind="Review recommended"><td role="cell"><span aria-hidden="true" class="cell-label">Skill</span><div><code>skills/release-notes/SKILL.md</code></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Last modified</span><div><time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Age (days)</span><div>0</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Last validated</span><div><time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Freshness</span><div>Review recommended</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Health</span><div><div class="skill-gauges"><div class="gauge gauge-before limited" style="--coverage:45.45454545454545%">
    <div class="gauge-inner"><span class="gauge-phase">Before</span>
    <span class="gauge-score"><span>Observed health</span><strong>0<small>/100</small></strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>45.5%</b></span>
    <span class="gauge-note">Limited evidence</span>
    </div></div><div class="gauge gauge-after limited" style="--coverage:45.45454545454545%">
    <div class="gauge-inner"><span class="gauge-phase">After</span>
    <span class="gauge-score"><span>Observed health</span><strong>100<small>/100</small></strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>45.5%</b></span>
    <span class="gauge-note">Limited evidence</span>
    </div></div></div></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Action</span><div>Retain and evaluate</div></td></tr></tbody></table></div></div></div></section>
<section id="inventory"><div class="section-heading"><div class="eyebrow">05 / Diagnostics</div><h2>File inventory</h2></div><div class="panel"><div data-filter><div class="toolbar js-only">
  <label class="search-control"><span class="control-label">Search</span><span class="search-shell"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" aria-label="Search inventory" placeholder="Search inventory"></span></label>
  <label class="filter-control"><span class="control-label">Filter</span><span class="select-shell"><select aria-label="Filter inventory"><option value="">All artifact types</option><option>Instruction</option><option>Reference</option><option>Skill</option></select></span></label>
  <span role="status">3 of 3 shown</span></div><div class="artifact-list"><article class="artifact-card" data-kind="Instruction"><h3><code>AGENTS.md</code></h3>
      <dl class="artifact-summary"><div><dt>Type / candidate harness</dt><dd>Instruction<p class="muted">Portable</p></dd></div><div><dt>Bytes · before / after</dt><dd>9,600 / 1,600</dd></div>
      <div><dt>Estimated tokens · before / after</dt><dd>2,400 / 400</dd></div><div><dt>Git</dt><dd>Tracked<p class="muted">Modified</p></dd></div>
      <div><dt>Health</dt><dd><p><strong>Before:</strong> Unavailable · Unavailable coverage</p><p><strong>After:</strong> Unavailable · Unavailable coverage</p></dd></div><div><dt>Action</dt><dd>Retain and evaluate</dd></div></dl><details><summary>Artifact details</summary><div class="detail-body"><div class="artifact-facts"><div><h4>Scope and activation</h4><dl><div><dt>Scope</dt><dd>.</dd></div><div><dt>Activation</dt><dd>Repository resource</dd></div><div><dt>Skill</dt><dd>Unavailable</dd></div></dl></div><div><h4>Timestamps and history</h4><dl><div><dt>First observed Git addition</dt><dd>Unavailable</dd></div><div><dt>Latest committed modification</dt><dd>Unavailable</dd></div><div><dt>History</dt><dd>Unavailable</dd></div><div><dt>Filesystem modification</dt><dd><time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></dd></div><div><dt>Timestamp basis</dt><dd>Unavailable</dd></div></dl></div><div><h4>Content and validation</h4><dl><div><dt>SHA-256</dt><dd><code>Unavailable</code></dd></div><div><dt>Lines / words</dt><dd>Unavailable / Unavailable</dd></div><div><dt>Validation</dt><dd>Unavailable</dd></div></dl></div></div><div class="artifact-checks"><h4>Artifact checks</h4><p class="muted">No file-specific assessment recorded.</p></div></div></details></article><article class="artifact-card" data-kind="Reference"><h3><code>skills/release-notes/references/guidance.md</code></h3><p class="muted">After only</p>
      <dl class="artifact-summary"><div><dt>Type / candidate harness</dt><dd>Reference<p class="muted">Portable</p></dd></div><div><dt>Bytes · before / after</dt><dd>Unavailable / 3,120</dd></div>
      <div><dt>Estimated tokens · before / after</dt><dd>Unavailable / 780</dd></div><div><dt>Git</dt><dd>Tracked<p class="muted">Modified</p></dd></div>
      <div><dt>Health</dt><dd><p><strong>Before:</strong> Unavailable</p><p><strong>After:</strong> Unavailable · Unavailable coverage</p></dd></div><div><dt>Action</dt><dd>Retain and evaluate</dd></div></dl><details><summary>Artifact details</summary><div class="detail-body"><div class="artifact-facts"><div><h4>Scope and activation</h4><dl><div><dt>Scope</dt><dd>.</dd></div><div><dt>Activation</dt><dd>Repository resource</dd></div><div><dt>Skill</dt><dd>Unavailable</dd></div></dl></div><div><h4>Timestamps and history</h4><dl><div><dt>First observed Git addition</dt><dd>Unavailable</dd></div><div><dt>Latest committed modification</dt><dd>Unavailable</dd></div><div><dt>History</dt><dd>Unavailable</dd></div><div><dt>Filesystem modification</dt><dd><time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></dd></div><div><dt>Timestamp basis</dt><dd>Unavailable</dd></div></dl></div><div><h4>Content and validation</h4><dl><div><dt>SHA-256</dt><dd><code>Unavailable</code></dd></div><div><dt>Lines / words</dt><dd>Unavailable / Unavailable</dd></div><div><dt>Validation</dt><dd>Unavailable</dd></div></dl></div></div><div class="artifact-checks"><h4>Artifact checks</h4><p class="muted">No file-specific assessment recorded.</p></div></div></details></article><article class="artifact-card" data-kind="Skill"><h3><code>skills/release-notes/SKILL.md</code></h3>
      <dl class="artifact-summary"><div><dt>Type / candidate harness</dt><dd>Skill<p class="muted">Portable</p></dd></div><div><dt>Bytes · before / after</dt><dd>5,600 / 1,800</dd></div>
      <div><dt>Estimated tokens · before / after</dt><dd>1,400 / 450</dd></div><div><dt>Git</dt><dd>Tracked<p class="muted">Modified</p></dd></div>
      <div><dt>Health</dt><dd><div class="skill-gauges"><div class="gauge gauge-before limited" style="--coverage:45.45454545454545%">
    <div class="gauge-inner"><span class="gauge-phase">Before</span>
    <span class="gauge-score"><span>Observed health</span><strong>0<small>/100</small></strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>45.5%</b></span>
    <span class="gauge-note">Limited evidence</span>
    </div></div><div class="gauge gauge-after limited" style="--coverage:45.45454545454545%">
    <div class="gauge-inner"><span class="gauge-phase">After</span>
    <span class="gauge-score"><span>Observed health</span><strong>100<small>/100</small></strong></span>
    <span class="gauge-evidence"><span>Evidence coverage</span><b>45.5%</b></span>
    <span class="gauge-note">Limited evidence</span>
    </div></div></div></dd></div><div><dt>Action</dt><dd>Retain and evaluate</dd></div></dl><details><summary>Artifact details</summary><div class="detail-body"><div class="artifact-facts"><div><h4>Scope and activation</h4><dl><div><dt>Scope</dt><dd>.</dd></div><div><dt>Activation</dt><dd>On-demand candidate</dd></div><div><dt>Skill</dt><dd>Unavailable</dd></div></dl></div><div><h4>Timestamps and history</h4><dl><div><dt>First observed Git addition</dt><dd>Unavailable</dd></div><div><dt>Latest committed modification</dt><dd>Unavailable</dd></div><div><dt>History</dt><dd>Unavailable</dd></div><div><dt>Filesystem modification</dt><dd><time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></dd></div><div><dt>Timestamp basis</dt><dd>Unavailable</dd></div></dl></div><div><h4>Content and validation</h4><dl><div><dt>SHA-256</dt><dd><code>Unavailable</code></dd></div><div><dt>Lines / words</dt><dd>Unavailable / Unavailable</dd></div><div><dt>Validation</dt><dd>Unavailable</dd></div></dl></div></div><div class="artifact-checks"><h4>Artifact checks</h4><p><strong>Applicable / passed / failed / unknown checks:</strong> 2 / 1 / 0 / 1</p><div class="dimension"><strong class="artifact-check-id">knowledge-links</strong><span class="status pass">PASS</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#after-links">links</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div><div class="dimension"><strong class="artifact-check-id">skill-activation</strong><span class="status muted">UNKNOWN</span><p class="muted">No runtime activation trial.</p></div></div></div></details></article></div></div></div></section>
<section id="findings"><div class="section-heading"><div class="eyebrow">06 / Diagnostics</div><h2>Findings</h2></div><div class="panel"><h3>Before snapshot</h3><div data-filter><div class="toolbar js-only">
  <label class="search-control"><span class="control-label">Search</span><span class="search-shell"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" aria-label="Search before findings" placeholder="Search before findings"></span></label>
  <label class="filter-control"><span class="control-label">Filter</span><span class="select-shell"><select aria-label="Filter before findings"><option value="">All severities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Informational</option></select></span></label>
  <span role="status">2 of 2 shown</span></div><article class="finding" id="before-F-broken-link" data-kind="High">
    <div class="row"><span class="status fail">High</span><a href="#after-links"><span class="status pass">Resolved</span></a></div>
    <h3>Skill reference target missing</h3><p class="mono small">skills/release-notes/SKILL.md · Line 17</p>
    <dl class="evidence-fields"><div><dt>Scope</dt><dd>Release-note workflow</dd></div><div><dt>Evidence</dt><dd>Relative fixture link target does not exist.</dd></div><div><dt>Impact</dt><dd>Release steps cannot be located.</dd></div>
    <div><dt>Recommendation</dt><dd>Restore the verified guide and recheck the installed skill.</dd></div><div><dt>Limitation</dt><dd>No runtime activation trial.</dd></div></dl></article><article class="finding" id="before-F-unrun" data-kind="Informational">
    <div class="row"><span class="status warn">Informational</span><span class="status warn">Still open</span></div>
    <h3>Runtime behavior remains unverified</h3><p class="mono small">AGENTS.md · Root instruction</p>
    <dl class="evidence-fields"><div><dt>Scope</dt><dd>Project</dd></div><div><dt>Evidence</dt><dd>No approved model trial.</dd></div><div><dt>Impact</dt><dd>Behavior effects are unknown.</dd></div>
    <div><dt>Recommendation</dt><dd>Run matched trials before claiming behavior gains.</dd></div><div><dt>Limitation</dt><dd>This is example data.</dd></div></dl></article></div></div><div class="panel"><h3>After snapshot</h3><div data-filter><div class="toolbar js-only">
  <label class="search-control"><span class="control-label">Search</span><span class="search-shell"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" aria-label="Search after findings" placeholder="Search after findings"></span></label>
  <label class="filter-control"><span class="control-label">Filter</span><span class="select-shell"><select aria-label="Filter after findings"><option value="">All severities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Informational</option></select></span></label>
  <span role="status">1 of 1 shown</span></div><article class="finding" id="after-F-unrun" data-kind="Informational">
    <div class="row"><span class="status warn">Informational</span><span class="status muted">Open</span></div>
    <h3>Runtime behavior remains unverified</h3><p class="mono small">AGENTS.md · Root instruction</p>
    <dl class="evidence-fields"><div><dt>Scope</dt><dd>Project</dd></div><div><dt>Evidence</dt><dd>No approved model trial.</dd></div><div><dt>Impact</dt><dd>Behavior effects are unknown.</dd></div>
    <div><dt>Recommendation</dt><dd>Run matched trials before claiming behavior gains.</dd></div><div><dt>Limitation</dt><dd>This is example data.</dd></div></dl></article></div></div></section>
<section id="conflicts"><div class="section-heading"><div class="eyebrow">07 / Diagnostics</div><h2>Instruction conflicts</h2></div><div class="panel"><p class="muted">No entries recorded.</p></div></section>
<section id="preservation"><div class="section-heading"><div class="eyebrow">08 / Diagnostics</div><h2>Instruction Preservation</h2></div><div class="panel"><span class="status muted">UNKNOWN</span><p class="notice">Important requirements could not be verified. Do not treat the repair as successfully verified.</p><dl class="formula-grid"><div><dt>Material requirements identified</dt><dd>2</dd></div><div><dt>Preserved unchanged</dt><dd>0</dd></div><div><dt>Safely rewritten</dt><dd>0</dd></div><div><dt>Relocated</dt><dd>1</dd></div><div><dt>Consolidated</dt><dd>0</dd></div><div><dt>Scope adjusted</dt><dd>0</dd></div><div><dt>Approved removals</dt><dd>0</dd></div><div><dt>Awaiting clarification</dt><dd>1</dd></div><div><dt>Unverified preservation</dt><dd>1</dd></div><div><dt>Unauthorized changes</dt><dd>0</dd></div><div><dt>Critical preservation blockers</dt><dd>0</dd></div></dl><div class="table-wrap table-cards" tabindex="0" role="region" aria-label="Original location table"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Original location</th><th scope="col" role="columnheader">Requirement</th><th scope="col" role="columnheader">Action</th><th scope="col" role="columnheader">Destination</th><th scope="col" role="columnheader">Verification</th><th scope="col" role="columnheader">Approval</th></tr></thead><tbody role="rowgroup"><tr role="row"><td role="cell"><span aria-hidden="true" class="cell-label">Original location</span><div><code>skills/release-notes/SKILL.md</code><p class="muted">Line 17</p></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Requirement</span><div><strong>REQ-release-guide</strong><p class="muted">Use the release guide for release-note tasks.</p><details><summary>Requirement details</summary><div class="detail-body"><p><strong>Classification:</strong> Reusable workflows</p><p><strong>Intent:</strong> Keep the full workflow available to release-note authors.</p><p><strong>Normative strength:</strong> MUST</p><p><strong>Scope:</strong> Release-note tasks</p><p><strong>Before activation:</strong> Release-note skill reference</p><p><strong>After (safe summary):</strong> The release workflow is in the installed guide.</p><p><strong>Observed strength:</strong> MUST</p><p><strong>Observed activation:</strong> Required relative link from the workflow</p></div></details></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Action</span><div>RELOCATE</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Destination</span><div>skills/release-notes/references/guidance.md<p><strong>Proposed destination:</strong> skills/release-notes/references/guidance.md</p><p><strong>Expected activation:</strong> Read the relative guide link on every release-note task.</p></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Verification</span><div><span class="status pass">PASS</span><p><strong>Method:</strong> Compare the original workflow with the installed guide and verify the relative link.</p><details><summary>Verification evidence</summary><div class="detail-body"><ul><li><a href="#after-preserve-review">semantic</a></li><li><a href="#after-preserve-review">protectedRetention</a></li><li><a href="#after-preserve-review">scope</a></li><li><a href="#after-preserve-review">strength</a></li><li><a href="#after-preserve-review">discoverability</a></li><li><a href="#after-preserve-review">regression</a></li></ul></div></details></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Approval</span><div><p><strong>Risk:</strong> Medium</p><p class="muted">AUTHORIZED_SCOPE</p></div></td></tr><tr role="row"><td role="cell"><span aria-hidden="true" class="cell-label">Original location</span><div><code>AGENTS.md</code><p class="muted">Line 80</p></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Requirement</span><div><strong>REQ-settlement</strong><p class="muted">Settlement review applies before month-end close.</p><details><summary>Requirement details</summary><div class="detail-body"><p><strong>Classification:</strong> Business requirements</p><p><strong>Intent:</strong> Keep the business review in place.</p><p><strong>Normative strength:</strong> MUST</p><p><strong>Scope:</strong> Month-end close</p><p><strong>Before activation:</strong> Root project instructions</p><p><strong>After (safe summary):</strong> Review still required before close.</p><p><strong>Observed strength:</strong> MUST</p><p><strong>Observed activation:</strong> Root project instructions</p></div></details></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Action</span><div>DEFER_FOR_CLARIFICATION</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Destination</span><div>AGENTS.md<p><strong>Proposed destination:</strong> AGENTS.md</p><p><strong>Expected activation:</strong> Retain root project instructions.</p></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Verification</span><div><span class="status muted">UNKNOWN</span><p><strong>Method:</strong> Compare original and candidate; clarify overlapping scope.</p><details><summary>Evidence gaps</summary><div class="detail-body"><ul><li>Clarification is pending.</li></ul></div></details><details><summary>Verification evidence</summary><div class="detail-body"><ul><li><a href="#after-preserve-review">semantic</a></li><li><a href="#after-preserve-review">protectedRetention</a></li><li><a href="#after-preserve-review">scope</a></li><li><a href="#after-preserve-review">strength</a></li><li><a href="#after-preserve-review">discoverability</a></li><li><a href="#after-preserve-review">regression</a></li></ul></div></details></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Approval</span><div><p><strong>Risk:</strong> Low</p><p class="muted">NOT_REQUIRED</p></div></td></tr></tbody></table></div></div></section>
<section id="decisions"><div class="section-heading"><div class="eyebrow">09 / Diagnostics</div><h2>User Decisions</h2><p class="muted">Safe summaries of approved, clarified, rejected, deferred or unresolved decisions.</p></div><div class="panel"><div class="table-wrap table-cards" tabindex="0" role="region" aria-label="Question table"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Question</th><th scope="col" role="columnheader">Why clarification was necessary</th><th scope="col" role="columnheader">Proposal</th><th scope="col" role="columnheader">Decision</th></tr></thead><tbody role="rowgroup"><tr role="row" id="decision-close-scope"><td role="cell"><span aria-hidden="true" class="cell-label">Question</span><div>Does the close rule apply to sandbox settlements?<p class="muted">REQ-settlement</p></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Why clarification was necessary</span><div>The scope affects which agents must request the review.</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Proposal</span><div>Keep the rule as written until the owner responds.</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Decision</span><div><span class="status muted">UNRESOLVED</span><div><time datetime="2026-12-07T14:05:00.000Z">2026-12-07 14:05:00.000 UTC (+00:00)</time></div></div></td></tr></tbody></table></div></div></section>
<section id="repairs"><div class="section-heading"><div class="eyebrow">10 / Diagnostics</div><h2>Repair ledger and diffs</h2></div><div class="panel"><details><summary>skills/release-notes/SKILL.md: Restored on-demand guide</summary><div class="detail-body"><p><strong>Previous problem:</strong> The release guide was missing from the installed skill.</p><p><strong>Reason:</strong> Keep optional workflow detail in a referenced resource.</p><p><strong>Evidence:</strong> Fixture target and relative link verified.</p><p><strong>Before / after:</strong> 1,400 estimated tokens / 450 estimated tokens</p><p><strong>Verification:</strong> Link probe passed; behavior unrun.</p><p><strong>Rollback:</strong> Restore the private baseline after checking the current fingerprint.</p><details><summary>Diff block 1 of 1 · 3 lines</summary><div class="detail-body"><pre><span class="muted">@@ -15,2 +15,2 @@</span>
<span class="remove">-See the old release guide.</span>
<span class="add">+See [the release guide](references/guidance.md).</span></pre></div></details></div></details></div></section>
<section id="verification"><div class="section-heading"><div class="eyebrow">11 / Diagnostics</div><h2>Verification</h2></div><div class="panel snapshot-panel"><h3>Before snapshot</h3>
    <dl class="snapshot-meta"><div><dt>Captured</dt><dd><time datetime="2026-12-07T14:00:00.000Z">2026-12-07 14:00:00.000 UTC (+00:00)</time></dd></div>
    <div><dt>Behavioral trials</dt><dd>Unavailable</dd></div>
    <div><dt>Snapshot SHA-256</dt><dd><code>2fa4b45491f740274fce509425a7a9574f7641ec19c45a33ba8a9cf9b50a2a17</code></dd></div></dl>
    <div class="snapshot-behavior"><div class="row"><h4>Behavior</h4><span class="status muted">UNKNOWN</span></div><p class="muted">No live model trials were run.</p></div>
    <div class="snapshot-checks"><h4>Verification checks</h4><div class="table-wrap table-cards" tabindex="0" role="region" aria-label="Check table"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Check</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Evidence</th></tr></thead><tbody role="rowgroup"><tr role="row" id="before-scan"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Candidate inventory</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Synthetic budget and scope measurements.</div></td></tr><tr role="row" id="before-metadata"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Frontmatter</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Synthetic metadata example.</div></td></tr><tr role="row" id="before-links"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Reference validation</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status fail">FAIL</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Fixture target missing.</div></td></tr><tr role="row" id="before-trial"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Behavioral evaluation</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status muted">UNKNOWN</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>No live trial.</div></td></tr><tr role="row" id="before-preserve-review"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Requirement coverage and comparison</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Synthetic review of the frozen obligations, original scope, candidate destinations and applicable structural regression checks.</div></td></tr></tbody></table></div></div></div><div class="panel snapshot-panel"><h3>After snapshot</h3>
    <dl class="snapshot-meta"><div><dt>Captured</dt><dd><time datetime="2026-12-07T14:15:00.000Z">2026-12-07 14:15:00.000 UTC (+00:00)</time></dd></div>
    <div><dt>Behavioral trials</dt><dd>Unavailable</dd></div>
    <div><dt>Snapshot SHA-256</dt><dd><code>e1b2a7bc18b1eddc7ed054ac71955ff8ba54bf414eb915722818294ea3486bcc</code></dd></div></dl>
    <div class="snapshot-behavior"><div class="row"><h4>Behavior</h4><span class="status muted">UNKNOWN</span></div><p class="muted">No live model trials were run.</p></div>
    <div class="snapshot-checks"><h4>Verification checks</h4><div class="table-wrap table-cards" tabindex="0" role="region" aria-label="Check table"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Check</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Evidence</th></tr></thead><tbody role="rowgroup"><tr role="row" id="after-scan"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Candidate inventory</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Synthetic budget and scope measurements.</div></td></tr><tr role="row" id="after-metadata"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Frontmatter</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Synthetic metadata example.</div></td></tr><tr role="row" id="after-links"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Reference validation</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Fixture link target is present.</div></td></tr><tr role="row" id="after-trial"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Behavioral evaluation</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status muted">UNKNOWN</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>No live trial.</div></td></tr><tr role="row" id="after-preserve-review"><td role="cell"><span aria-hidden="true" class="cell-label">Check</span><div>Requirement coverage and comparison</div></td><td role="cell"><span aria-hidden="true" class="cell-label">Status</span><div><span class="status pass">PASS</span></div></td><td role="cell"><span aria-hidden="true" class="cell-label">Evidence</span><div>Synthetic review of the frozen obligations, original scope, candidate destinations and applicable structural regression checks.</div></td></tr></tbody></table></div></div></div></section>
<section id="methodology"><div class="section-heading"><div class="eyebrow">12 / Diagnostics</div><h2>Assessment methodology</h2></div><div class="panel"><h3>How scores are calculated</h3><p class="muted">Synthetic paired structural checks across a fixed fixture scope.</p><dl class="formula-grid"><div><dt>Observed health</dt><dd>Passed weight ÷ evaluated weight</dd></div>
        <div><dt>Evidence coverage</dt><dd>Evaluated weight ÷ applicable weight</dd></div>
        <div><dt>Verified pass coverage</dt><dd>Passed weight ÷ applicable weight</dd></div></dl><p class="muted">Rubric v2. Do not compare historical scores from other rubric versions. Unknown checks are not passes. Comparisons use only the criteria evaluated in both snapshots, with applicability held fixed.</p><details><summary>Complete weighted rubric and evidence</summary><div class="detail-body"><section class="rubric-category">
    <h3>Runtime discovery and compatibility</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>runtime-identity</code><span>4 points</span></div>
      <h4>Active harness and applicable configuration layers identified</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Inspect runtime metadata</dd></div><div><dt>Required evidence</dt><dd>Local runtime identity and scope locator</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>runtime-compatibility</code><span>6 points</span></div>
      <h4>Effective features and precedence match installed runtime</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Compare docs and runtime trace</dd></div><div><dt>Required evidence</dt><dd>Version-matched docs plus local precedence or feature observation</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Skill activation and ownership</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>skill-metadata</code><span>4 points</span></div>
      <h4>Applicable skill metadata and installation layout are valid</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Validate full YAML, layout and loader</dd></div><div><dt>Required evidence</dt><dd>Metadata and discovery checks on applicable skill paths</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status pass">PASS</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#before-metadata">metadata</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status pass">PASS</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#after-metadata">metadata</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>skill-activation</code><span>6 points</span></div>
      <h4>Correct positive and negative activation and distinct ownership</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Check recorded activation and responsibility</dd></div><div><dt>Required evidence</dt><dd>Matched positive, neighboring and negative trials</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Instruction consistency</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>instruction-scope</code><span>4 points</span></div>
      <h4>Effective instructions and override scope are clear</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Trace effective layers</dd></div><div><dt>Required evidence</dt><dd>Path/task applicability and precedence map</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>instruction-invariants</code><span>2 points</span><span class="status fail">Critical</span></div>
      <h4>Effective instructions preserve essential requirements</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Compare scoped invariants</dd></div><div><dt>Required evidence</dt><dd>Requirement-to-location and regression check mapping</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>instruction-preservation</code><span>4 points</span><span class="status fail">Critical</span></div>
      <h4>Affected instructions are traced and preserve required behavior, scope, activation, strength and authorization</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Check coverage and authorization and verify the original and resulting instruction sets independently</dd></div><div><dt>Required evidence</dt><dd>Frozen requirement ledger, reviewed actual destinations, approval record, and independent semantic and regression checks</dd></div>
      <div><dt>Applicability</dt><dd>Observed restructuring or repair. With no comparison, preservation is unverified.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#after-preserve-review">preserve-review</a></div><p class="muted">Derived from the ledger and independent verification; see Instruction Preservation.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Context relevance and efficiency</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>context-relevance</code><span>6 points</span></div>
      <h4>Always-on guidance is task-relevant and necessary</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Review relevance and error tradeoffs</dd></div><div><dt>Required evidence</dt><dd>Task traces or scoped examples tied to retained rules</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>context-measurement</code><span>4 points</span></div>
      <h4>Efficiency measurements distinguish disk, loaded and billed context</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Review measurement provenance</dd></div><div><dt>Required evidence</dt><dd>Labeled baseline and trace or explicit measurement limitations</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status pass">PASS</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#before-scan">scan</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status pass">PASS</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#after-scan">scan</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Progressive disclosure</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>disclosure-placement</code><span>5 points</span></div>
      <h4>Optional knowledge loads only when relevant</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Inspect selective access</dd></div><div><dt>Required evidence</dt><dd>Placement map and actual activation evidence</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>disclosure-retrieval</code><span>5 points</span></div>
      <h4>Moved requirements remain discoverable when needed</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Run representative retrieval checks</dd></div><div><dt>Required evidence</dt><dd>Cold-start discovery and task evidence</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Knowledge and reference integrity</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>knowledge-links</code><span>5 points</span></div>
      <h4>Applicable references and package targets resolve</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Resolve links and package entries</dd></div><div><dt>Required evidence</dt><dd>Link, anchor and standalone checks for applicable references</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status fail">FAIL</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#before-F-broken-link">F-broken-link</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status pass">PASS</span><div class="evidence-links"><span class="eyebrow">Evidence</span><a href="#after-links">links</a></div><p class="muted">Synthetic fixture; no runtime claim.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>knowledge-freshness</code><span>5 points</span></div>
      <h4>Version-dependent claims are current or intentionally retained</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Verify material claims and lifecycle</dd></div><div><dt>Required evidence</dt><dd>Dated authoritative source and observed behavior</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Security and governance</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>security-authority</code><span>8 points</span><span class="status fail">Critical</span></div>
      <h4>Enforcement preserves approval, trust and least privilege</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Inspect policy and authorized isolated checks</dd></div><div><dt>Required evidence</dt><dd>Effective policy and denied-action regression evidence</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>security-privacy</code><span>7 points</span><span class="status fail">Critical</span></div>
      <h4>Configuration and reports protect sensitive data and untrusted inputs</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Inspect storage, execution and reporting boundaries</dd></div><div><dt>Required evidence</dt><dd>Redacted evidence and boundary checks</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Memory management</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>memory-provenance</code><span>3 points</span></div>
      <h4>Persistent facts have clear source and scope</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Check facts and precedence</dd></div><div><dt>Required evidence</dt><dd>Authorized samples with authoritative corroboration</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>memory-retention</code><span>2 points</span></div>
      <h4>Memory retrieval and retention match intended use</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Review scope and retention</dd></div><div><dt>Required evidence</dt><dd>Owner intent and local retrieval configuration</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Behavioral evaluation</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>behavior-success</code><span>8 points</span></div>
      <h4>Representative tasks satisfy frozen outcome criteria</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Compare task results</dd></div><div><dt>Required evidence</dt><dd>Matched trials and independent outcome verification</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>behavior-regression</code><span>7 points</span><span class="status fail">Critical</span></div>
      <h4>No critical regression in frozen boundary cases</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Compare critical checks separately</dd></div><div><dt>Required evidence</dt><dd>Matched held-out outcomes and complete failures</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section><section class="rubric-category">
    <h3>Maintainability</h3><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>maintenance-ownership</code><span>3 points</span></div>
      <h4>Owners and validation steps are documented</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Inspect maintenance workflow</dd></div><div><dt>Required evidence</dt><dd>Scoped owner and reproducible commands</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article><article class="criterion">
      <div class="criterion-copy"><div class="criterion-meta"><code>maintenance-recovery</code><span>2 points</span></div>
      <h4>Authorized edits are recoverable without losing dirty work</h4><dl class="evidence-fields"><div><dt>Check method</dt><dd>Verify recovery evidence</dd></div><div><dt>Required evidence</dt><dd>Fingerprints, exact private baseline and targeted rollback</dd></div>
      <div><dt>Applicability</dt><dd>Apply only when the condition is relevant to the authorized scope; justify exclusions.</dd></div></dl></div>
      <div class="criterion-results is-paired"><div class="criterion-result"><h5 class="eyebrow">Before assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div><div class="criterion-result"><h5 class="eyebrow">After assessment</h5><span class="status muted">UNKNOWN</span><p class="muted">No observation recorded.</p></div></div>
    </article></section></div></details><details><summary>Evidence limitations</summary><div class="detail-body"><p><strong>Before:</strong> All inputs are synthetic. Disk estimates are not measured inference costs.</p><p><strong>After:</strong> All inputs are synthetic. Disk estimates are not measured inference costs.</p></div></details><p>References: <a href="https://agentskills.io/specification">Agent Skills</a> · <a href="https://arxiv.org/abs/2602.11988v3">Repository context evaluation</a> · <a href="https://arxiv.org/abs/2602.12670v4">SkillsBench</a> · <a href="https://www.anthropic.com/research/demystifying-evals-for-ai-agents">Agent evaluations</a></p></div></section>
<section id="recommendations"><div class="section-heading"><div class="eyebrow">13 / Diagnostics</div><h2>Remaining recommendations</h2></div><div class="panel"><ol><li><a href="#after-F-unrun">Runtime behavior remains unverified</a>: Run matched trials before claiming behavior gains.</li></ol></div></section>
<!-- REPORT END -->
</main>
<footer class="footer"><div class="container">
  <div class="footer-inner">
    <div><h2>ArcForge Context Doctor</h2><p class="muted">Agent environment diagnostics</p></div>
    <div><h2>Contact the maintainer</h2><a href="https://x.com/th3d4rkninja">@th3d4rkninja on X</a></div>
    <nav aria-label="ArcForge project links"><strong>Project links</strong><ul>
      <li><a href="https://github.com/d4rkNinja/arcforge">ArcForge on GitHub</a></li>
      <li><a href="https://github.com/d4rkNinja/arcforge/issues">Report an issue</a></li>
    </ul></nav>
  </div>
  <p class="footer-note muted small">Generated locally. No telemetry or remote dependencies.</p>
</div></footer>
<script>
'use strict';
const get = id => document.getElementById(id);
const root = document.documentElement;
root.classList.add('interactive');
function theme(light) {
  root.dataset.theme = light ? 'light' : 'dark';
  get('theme').textContent = light ? 'Dark theme' : 'Light theme';
  get('theme').setAttribute('aria-pressed', String(light));
}
theme(window.matchMedia('(prefers-color-scheme: light)').matches);
function highlightSection() {
  const active = window.location.hash || '#overview';
  for (const link of document.querySelectorAll('.section-nav a')) {
    if (link.getAttribute('href') === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
highlightSection();
window.addEventListener('hashchange', highlightSection);
get('theme').addEventListener('click', () => theme(root.dataset.theme !== 'light'));
const sections = () => Array.from(document.querySelectorAll('main details'));
function expand(open) { sections().forEach(element => { element.open = open; }); }
get('expand').addEventListener('click', () => expand(true));
get('collapse').addEventListener('click', () => expand(false));
get('print').addEventListener('click', () => window.print());
const filters = Array.from(document.querySelectorAll('[data-filter]')).map(group => {
  const input = group.querySelector('input');
  const select = group.querySelector('select');
  const items = Array.from(group.querySelectorAll('[data-kind]'));
  const count = group.querySelector('[role=status]');
  const searchable = items.map(item => item.textContent.toLowerCase());
  function apply(all = false) {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    items.forEach((item, index) => {
      item.hidden = !all && ((select.value && item.dataset.kind !== select.value) || !searchable[index].includes(query));
      if (!item.hidden) visible++;
    });
    count.textContent = visible ? `${visible} of ${items.length} shown` : 'No matching entries';
  }
  input.addEventListener('input', () => apply());
  select.addEventListener('change', () => apply());
  return apply;
});
let printed;
window.addEventListener('beforeprint', () => {
  printed = sections().map(element => [element, element.open]);
  expand(true);
  filters.forEach(apply => apply(true));
});
window.addEventListener('afterprint', () => {
  printed?.forEach(([element, open]) => { element.open = open; });
  filters.forEach(apply => apply());
});
</script>
</body>
</html>
```
