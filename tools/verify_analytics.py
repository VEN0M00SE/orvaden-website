#!/usr/bin/env python3
"""Repository maintenance guard for the static ORVADEN site. No network or writes."""
from pathlib import Path
import argparse, re, subprocess, sys

JS = 'assets/orvaden-analytics-v1.js'
CSS = 'assets/orvaden-analytics-v1.css'
FOOTER = 'data-orvaden-privacy-settings'
PAT = re.compile(r'googletagmanager\.com|google-analytics\.com|\bgtag\s*\(|\bG-[A-Z0-9]{6,}\b|\bGTM-[A-Z0-9]+\b', re.I)

def public_files(root):
    items = subprocess.check_output(['git','ls-files','-z','--cached','--others','--exclude-standard'], cwd=root).decode().split('\0')
    return sorted(set(p for p in items if p and Path(p).suffix.lower() in {'.html','.htm','.js','.mjs'} and (root/p).is_file()))

def verify(root, release=False):
    errors=[]
    for p in [JS,CSS]:
        if not (root/p).is_file(): errors.append(f'Missing {p}')
    if errors: return errors
    js=(root/JS).read_text()
    files=public_files(root)
    pages=[p for p in files if p.endswith(('.html','.htm'))]
    if not pages: errors.append('No HTML pages found')
    if 'G-MNLWE9PMV8' not in js: errors.append('Unexpected measurement ID')
    for p in pages:
        s=(root/p).read_text()
        if s.count(f'src="/{JS}"')!=1 or s.count(f'href="/{CSS}"')!=1: errors.append(f'{p}: expected exactly one analytics JS/CSS reference')
        if s.count(FOOTER)!=1 or not re.search(r'<footer\b[^>]*>.*?'+FOOTER+r'.*?</footer>',s,re.S|re.I): errors.append(f'{p}: missing/duplicate footer Privacy Settings')
        if not re.search(r'<meta\s+name="referrer"\s+content="strict-origin"\s*/?>',s,re.I): errors.append(f'{p}: missing strict-origin referrer policy')
        r='/' if p=='index.html' else '/'+p[:-len('index.html')] if p.endswith('/index.html') else '/'+p
        if not re.search(re.escape("'"+r+"'")+r'\s*:',js): errors.append(f'{p}: missing fixed public route in analytics code')
    for p in files:
        if p==JS: continue
        s=(root/p).read_text()
        # The privacy policy legitimately contains the disclosed _ga measurement cookie,
        # not an additional tag. Detect executable installations or external tag URLs.
        if PAT.search(s): errors.append(f'{p}: possible competing analytics/GTM installation; inspect before release')
    if (root/'privacy/index.html').read_text().count('id="website-analytics"')!=1: errors.append('Missing/duplicate website privacy disclosure')
    if release and 'const LIVE_ENABLED = true;' not in js: errors.append('Release gate is OFF; do not enable before explicit approval and GA Admin checks')
    return errors

def main():
    p=argparse.ArgumentParser();p.add_argument('--release',action='store_true');p.add_argument('--root',default='.')
    a=p.parse_args();root=Path(a.root).resolve();errors=verify(root,a.release)
    if errors:
        print('\n'.join('FAIL: '+e for e in errors));return 1
    pages=[p for p in public_files(root) if p.endswith(('.html','.htm'))]
    print(f'PASS: {len(pages)} HTML pages; single shared integration, footer controls, route registrations and disclosure verified.')
    print('This static check does not verify GA4 Admin settings or Google network payloads.')
    return 0
if __name__=='__main__':sys.exit(main())
