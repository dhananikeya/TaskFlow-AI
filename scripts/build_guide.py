# TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries.
"""Regenerate the static on-site documentation from docs/*.md (requires pandoc)."""
from pathlib import Path
import html, re, subprocess
from urllib.parse import urlsplit, urlunsplit

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"guide"
OUT.mkdir(exist_ok=True)
GROUPS = [
 ("Start here", [
  ("platform-guide","Platform overview","Architecture, functionality and implementation boundaries."),
  ("demo-walkthrough","Guided walkthrough","Follow a fictional business request through controlled resolution."),
  ("business-analysis","Business analysis","Business requirements, current/future state, controls and acceptance criteria.")
 ]),
 ("Operational workflows", [
  ("release-management","Release management","Plan changes, dependencies, readiness evidence and independent approval."),
  ("client-onboarding","Client onboarding","Verification, activation, follow-up and escalation."),
  ("review-cycle","Semiannual reviews","Recurring review generation and controlled reminder drafts."),
  ("automation-impact","Automation & impact","Executable workflows and transparent modeled impact."),
  ("stakeholder-reporting","Stakeholder reporting","Operational indicators, reconciliations and export controls.")
 ]),
 ("Data & intelligence", [
  ("data-hub","Universal Data Hub","Configurable ingestion, data quality, rules and governance."),
  ("data-hub-sop","Standard operating procedure","Operating procedures, responsibilities, exceptions and acceptance evidence."),
  ("ai-evaluation","AI evaluation","Structured prompting, evidence validation and provider evaluation."),
  ("google-workspace","Google Workspace","Install and validate the point-in-time reporting bridge."),
  ("public-data","Public data & provenance","Source lineage, suitability, mapping and responsible data use.")
 ]),
 ("Quality assurance", [
  ("acceptance","Acceptance register","Verified results, open UAT items and production boundaries.")
 ])
]
DOCS={slug:(label,description,group) for group,items in GROUPS for slug,label,description in items}
ESC=html.escape
def rewrite_attr(m):
    kind,raw=m.group(1),html.unescape(m.group(2))
    u=urlsplit(raw)
    if u.scheme or u.netloc or not u.path:
        return m.group(0)
    path=u.path
    if path=="../README.md": path="../"
    elif path.startswith("../google-sheets/"): path="https://github.com/dhananikeya/TaskFlow-AI/blob/main/"+path[3:]
    elif path.startswith("assets/"): path="../docs/"+path
    elif path.endswith(".md") and path[:-3] in DOCS: path=path[:-3]+".html"
    else: return m.group(0)
    result=path+("?" + u.query if u.query else "")+("#"+u.fragment if u.fragment else "")
    return f'{kind}="{ESC(result,quote=True)}"'
def header():
    return '''<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="nav-shell"><a class="brand" href="../" aria-label="TaskFlow AI home"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>TaskFlow<span class="brand-ai"> AI</span></span></a><nav aria-label="Main navigation"><a href="../#platform">Platform</a><a href="./" aria-current="page">Documentation</a><a href="../#validation">Validation</a></nav><a class="button nav-cta" href="../workspace.html">Launch workspace <span aria-hidden="true">↗</span></a></div></header>'''
def page(title,body,description):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="author" content="Keya Dhanani"><meta name="description" content="{ESC(description,quote=True)}"><title>{ESC(title)} | TaskFlow AI</title><link rel="stylesheet" href="../showcase.css?v=20261220-1"><link rel="stylesheet" href="guide.css?v=20261220-1"></head>
<body>{header()}{body}<footer><div class="shell footer-inner"><div><a class="brand" href="../">TaskFlow AI</a><p>Designed and developed by Keya Dhanani.</p><p>© 2026 Keya Dhanani. All rights reserved. <a href="../ownership.html">Ownership and permitted use</a></p></div><div class="footer-links"><a href="./">Documentation</a><a href="../workspace.html">Launch workspace</a><a href="https://github.com/dhananikeya/TaskFlow-AI">Source code ↗</a></div></div><div class="shell footer-note">Independent portfolio prototype. All internal workflows and records are simulated; see the acceptance register for verified scope and limitations.</div></footer></body></html>'''
def side(active):
    pieces=['<aside class="doc-sidebar"><a class="doc-home" href="./">Documentation home</a><nav aria-label="Documentation chapters">']
    for group,items in GROUPS:
        pieces.append(f'<p>{ESC(group)}</p><ul>')
        for slug,label,_ in items:
            attr=' aria-current="page"' if slug==active else ''
            pieces.append(f'<li><a href="{slug}.html"{attr}>{ESC(label)}</a></li>')
        pieces.append('</ul>')
    pieces.append('</nav></aside>')
    return ''.join(pieces)
def doc(slug):
    label,desc,group=DOCS[slug]
    source=ROOT/"docs"/(slug+".md")
    content=subprocess.check_output(["pandoc","--from=gfm-raw_html","--to=html5",str(source)],text=True)
    h1=re.search(r'<h1[^>]*>(.*?)</h1>',content,re.S)
    title=html.unescape(re.sub('<[^>]+>','',h1.group(1))) if h1 else label
    if h1: content=content[:h1.start()]+content[h1.end():]
    content=re.sub(r'(href|src)="([^"]+)"',rewrite_attr,content)
    content=content.replace('<table>','<div class="doc-table" tabindex="0" role="region" aria-label="Documentation table"><table>').replace('</table>','</table></div>')
    headings=re.findall(r'<h2 id="([^"]+)">(.*?)</h2>',content,re.S)
    toc=''.join(f'<a href="#{ESC(id_,quote=True)}">{ESC(html.unescape(re.sub("<[^>]+>","",text)))}</a>' for id_,text in headings)
    contents=f'<aside class="doc-toc"><p>ON THIS PAGE</p>{toc}</aside>' if toc else ''
    keys=list(DOCS); i=keys.index(slug)
    pages=[]
    if i: pages.append(f'<a href="{keys[i-1]}.html"><span>Previous</span>{ESC(DOCS[keys[i-1]][0])}</a>')
    if i+1<len(keys): pages.append(f'<a href="{keys[i+1]}.html"><span>Next</span>{ESC(DOCS[keys[i+1]][0])}</a>')
    body=f'''<main id="main" class="doc-shell">{side(slug)}<article class="doc-article"><div class="crumb"><a href="./">Documentation</a> <span>/</span> {ESC(group)}</div><h1>{ESC(title)}</h1><p class="doc-description">{ESC(desc)}</p><div class="doc-content">{content}</div><nav class="doc-paging" aria-label="Previous and next chapters">{''.join(pages)}</nav><a class="source-link" href="https://github.com/dhananikeya/TaskFlow-AI/blob/main/docs/{slug}.md">View Markdown source ↗</a></article>{contents}</main>'''
    (OUT/(slug+".html")).write_text(page(title,body,desc),encoding="utf-8")
def index():
    cards=[]
    for group,items in GROUPS:
        card=''.join(f'<a class="guide-card" href="{slug}.html"><h3>{ESC(label)} <span aria-hidden="true">↗</span></h3><p>{ESC(desc)}</p></a>' for slug,label,desc in items)
        cards.append(f'<section class="guide-category"><h2>{ESC(group)}</h2><div class="guide-cards">{card}</div></section>')
    body=f'''<main id="main"><section class="guide-hero"><div class="shell"><a href="../" class="guide-back">← Back to project</a><h1>Project documentation</h1><p>Explore the requirements, workflows, implementation decisions, operating procedures and verification behind TaskFlow AI.</p><div class="guide-hero-actions"><a class="button primary" href="demo-walkthrough.html">Start the guided walkthrough →</a><a class="button outline" href="acceptance.html">Review validation evidence</a></div></div></section><div class="shell guide-index">{''.join(cards)}</div></main>'''
    (OUT/"index.html").write_text(page("Project documentation",body,"TaskFlow AI requirements, workflow guides and verification documentation."),encoding="utf-8")
if __name__=="__main__":
    for slug in DOCS: doc(slug)
    index()
