"""Daily Tech pulse feed: fetch RSS/Atom feeds from engineering blogs and tech news, write data/tech/feed.js.

Run by .github/workflows/tech-feed.yml every morning (or by hand: python tools/fetch_feed.py).
Standard library only. Each item keeps the source's own title, link, date and a short plain-text excerpt of the
source's own summary (no rewriting). Items from the last 14 days are kept, merged with the previous file, newest first.
A feed that fails is skipped; the run fails only if every feed fails.
"""
import json, re, sys, html, os, datetime as dt, urllib.request
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'tech', 'feed.js')
KEEP_DAYS, PER_FEED, MAX_ITEMS = 14, 8, 160

# (area, source name, feed url). Areas match the digest's areas where they overlap.
FEEDS = [
    ('Data', 'Databricks blog', 'https://www.databricks.com/feed'),
    ('Data', 'AWS Big Data blog', 'https://aws.amazon.com/blogs/big-data/feed/'),
    ('Data', 'Confluent blog', 'https://www.confluent.io/rss.xml'),
    ('Data', 'Microsoft Fabric blog', 'https://blog.fabric.microsoft.com/en-us/blog/feed/'),
    ('Data', 'dbt Labs blog', 'https://www.getdbt.com/blog/rss.xml'),
    ('Cloud', 'AWS News blog', 'https://aws.amazon.com/blogs/aws/feed/'),
    ('Cloud', 'Azure blog', 'https://azure.microsoft.com/en-us/blog/feed/'),
    ('Cloud', 'Google Cloud blog', 'https://cloudblog.withgoogle.com/rss/'),
    ('Cloud', 'Cloudflare blog', 'https://blog.cloudflare.com/rss/'),
    ('Dev', 'GitHub blog', 'https://github.blog/feed/'),
    ('Dev', 'Python Insider', 'https://blog.python.org/feeds/posts/default'),
    ('Dev', 'InfoQ', 'https://feed.infoq.com/'),
    ('Dev', 'Martin Fowler', 'https://martinfowler.com/feed.atom'),
    ('Engineering', 'Netflix Tech Blog', 'https://netflixtechblog.com/feed'),
    ('Engineering', 'Engineering at Meta', 'https://engineering.fb.com/feed/'),
    ('Engineering', 'Airbnb Engineering', 'https://medium.com/feed/airbnb-engineering'),
    ('AI', 'Hugging Face blog', 'https://huggingface.co/blog/feed.xml'),
    ('AI', 'Google AI blog', 'https://blog.google/technology/ai/rss/'),
    ('AI', 'OpenAI news', 'https://openai.com/news/rss.xml'),
    ('Security', 'BleepingComputer', 'https://www.bleepingcomputer.com/feed/'),
    ('Security', 'Krebs on Security', 'https://krebsonsecurity.com/feed/'),
    ('Security', 'The Hacker News', 'https://feeds.feedburner.com/TheHackersNews'),
    ('News', 'Ars Technica', 'https://feeds.arstechnica.com/arstechnica/technology-lab'),
    ('News', 'TechCrunch', 'https://techcrunch.com/feed/'),
    ('News', 'The Verge', 'https://www.theverge.com/rss/index.xml'),
]
UA = 'OfferReady-TechPulse/1.0 (+static study app; daily fetch)'
TRACKING = re.compile(r'([?&])(utm_[a-z]+|ref|source|mc_cid|mc_eid)=[^&#]*', re.I)


def text(el):
    return '' if el is None else ''.join(el.itertext()).strip()


def clean(s, n=300):
    s = html.unescape(re.sub(r'<[^>]+>', ' ', html.unescape(s or '')))
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'(The post|Continue reading|Read more|\[…\]|\[\.\.\.\]).*$', '', s).strip()
    if len(s) > n:
        cut = s[:n]; i = max(cut.rfind('. '), cut.rfind('; '))
        s = (cut[:i + 1] if i > n * 0.5 else cut.rsplit(' ', 1)[0] + ' …')
    return s


def when(s):
    s = (s or '').strip()
    if not s:
        return None
    try:
        d = parsedate_to_datetime(s)
    except Exception:
        try:
            d = dt.datetime.fromisoformat(s.replace('Z', '+00:00'))
        except Exception:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=dt.timezone.utc)
    return d.astimezone(dt.timezone.utc)


def strip_tracking(u):
    u = TRACKING.sub(lambda m: m.group(1), u or '')
    return re.sub(r'[?&]+$', '', re.sub(r'\?&', '?', u))


def parse(xml_bytes):
    root = ET.fromstring(xml_bytes)
    tag = lambda e: e.tag.split('}')[-1]
    out = []
    for e in root.iter():
        t = tag(e)
        if t not in ('item', 'entry'):
            continue
        f = {tag(c): c for c in e}
        title = text(f.get('title'))
        link = ''
        if t == 'item':
            link = text(f.get('link'))
        else:
            for c in e:
                if tag(c) == 'link' and c.get('rel', 'alternate') == 'alternate':
                    link = c.get('href', ''); break
        date = when(text(f.get('pubDate')) or text(f.get('published')) or text(f.get('updated')) or text(f.get('date')))
        summ = text(f.get('description')) or text(f.get('summary')) or text(f.get('content')) or text(f.get('encoded'))
        if title and link.startswith('http') and date:
            out.append({'t': clean(title, 200), 'u': strip_tracking(link), 'd': date, 'x': clean(summ)})
    return out


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read()


def previous():
    try:
        s = open(OUT, encoding='utf8').read()
        return json.loads(s[s.index('=') + 1:].strip().rstrip(';'))['items']
    except Exception:
        return []


def main():
    now = dt.datetime.now(dt.timezone.utc); cutoff = now - dt.timedelta(days=KEEP_DAYS)
    items, ok, report = [], 0, []
    for area, name, url in FEEDS:
        try:
            got = [x for x in parse(fetch(url)) if cutoff <= x['d'] <= now + dt.timedelta(hours=12)]
            got.sort(key=lambda x: x['d'], reverse=True)
            for x in got[:PER_FEED]:
                items.append({'t': x['t'], 'u': x['u'], 's': name, 'a': area, 'd': x['d'].strftime('%Y-%m-%dT%H:%MZ'), 'x': x['x']})
            ok += 1; report.append(f'ok   {len(got[:PER_FEED]):2d}  {name}')
        except Exception as e:
            report.append(f'FAIL     {name}: {type(e).__name__}: {str(e)[:80]}')
    print('\n'.join(report))
    if not ok:
        print('every feed failed; keeping the old file'); sys.exit(1)
    seen = {x['u'] for x in items}
    for x in previous():   # keep older items that dropped off a feed but are still inside the window
        if x.get('u') not in seen and x.get('d', '') >= cutoff.strftime('%Y-%m-%dT%H:%MZ'):
            items.append(x); seen.add(x['u'])
    items.sort(key=lambda x: x['d'], reverse=True)
    items = items[:MAX_ITEMS]
    data = {'at': now.strftime('%Y-%m-%dT%H:%MZ'), 'feeds': ok, 'items': items}
    with open(OUT, 'w', encoding='utf8', newline='\n') as f:
        f.write('/* Generated by tools/fetch_feed.py (daily GitHub Action). Headlines and excerpts are the sources\' own; do not edit by hand. */\n')
        f.write('window.OR = window.OR || {}; OR.techFeed = ' + json.dumps(data, ensure_ascii=False, indent=0) + ';\n')
    print(f'{len(items)} items from {ok}/{len(FEEDS)} feeds -> {os.path.relpath(OUT, ROOT)}')


if __name__ == '__main__':
    main()
