#!/usr/bin/env python3
"""Builds one page per release at /music/<slug> from content.json.

Run from the site folder after adding or editing a release:
    python3 tools/build_release_pages.py

Each release in content.json (music.previousReleases, plus the current single)
can optionally have:
    "story":   "2-3 sentences about the song"
    "lyrics":  "Full lyrics. Put [Verse 1], [Chorus] etc. on their own lines."
    "credits": {"writtenBy": "...", "producedBy": "...", "featuring": "...", "label": "..."}
    "genius":  "https://genius.com/... link to that song's lyrics page (defaults to the artist page)"
Sections with nothing filled in are left off the page.
It also rewrites sitemap.xml so Google finds every page.
"""
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://officialbfree.com"
ARTIST_ID = SITE + "/#artist"
DEFAULT_PRODUCER = "Prod. By Bert"
GENIUS_ARTIST = "https://genius.com/artists/B-free-rapper"
GENRES = {"comfy-cozy": ["Hip-Hop"]}  # songs that differ from the default below
DEFAULT_GENRE = ["Hip-Hop", "R&B"]

e = lambda s: html.escape(str(s or ""), quote=True)


# YouTube upload dates (YYYY-MM-DD) for release-page video structured data; Google needs uploadDate.
VIDEO_UPLOAD_DATES = {
    "3v9jFnB9-m4": "2026-08-01T08:00:49-07:00",
    "Uj-Zg09h8fU": "2025-05-17T14:00:06-07:00",
    "lWAsoFatIo0": "2025-03-17T15:00:06-07:00",
    "TzUU74owZ0s": "2025-01-13T20:17:26-08:00",
}


def slug_of(r):
    if r.get("slug"):
        return r["slug"]
    s = str(r["title"]).lower().replace("ø", "o")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def youtube_id(url):
    m = re.search(r"(?:v=|youtu\.be/|/shorts/|/embed/)([A-Za-z0-9_-]{11})", url or "")
    return m.group(1) if m else ""


def featuring_from_title(title):
    m = re.search(r"\(feat\.\s*([^)]*)\)", title or "", re.I)
    if not m:
        return ""
    names = [n.strip() for n in re.split(r"\s*(?:&|,| and )\s*", m.group(1))]
    names = [n for n in names if n and not re.match(r"prod\.?\s*by\s*bert", n, re.I)]
    return ", ".join(names)


def clean_title(title):
    return re.sub(r"\s*\((?:feat\.|prod\.)[^)]*\)", "", title or "", flags=re.I).strip()


def releases(content):
    m = content["music"]
    out = []
    if m.get("currentSingle") and m.get("coverImage"):
        cur = {
            "title": m["currentSingle"], "type": "Single", "year": "", "image": m["coverImage"],
            "links": m.get("currentLinks") or {}, "slug": m.get("currentSlug"), "current": True,
        }
        for k in ("story", "lyrics", "credits", "video", "year", "type"):
            if m.get("current" + k[0].upper() + k[1:]):
                cur[k] = m["current" + k[0].upper() + k[1:]]
        out.append(cur)
    out += [dict(r) for r in m.get("previousReleases", [])]
    extras = {}
    path = os.path.join(ROOT, "releases-extra.json")
    if os.path.exists(path):
        with open(path) as f:
            for x in (json.load(f).get("releases") or []):
                if x.get("release"):
                    extras[x["release"]] = x
    for r in out:
        r["slug"] = slug_of(r)
        x = extras.get(r["slug"], {})
        for k in ("story", "lyrics", "genius", "artists", "year"):
            if (x.get(k) or "").strip():
                r[k] = x[k]
        if (x.get("producedBy") or "").strip():
            r.setdefault("credits", {})["producedBy"] = x["producedBy"]
    return out


def lyrics_html(text):
    parts = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = block.strip().split("\n")
        if re.match(r"^\[.*\]$", lines[0].strip()):
            parts.append('<p class="rp-tag">%s</p>' % e(lines[0].strip()))
            lines = lines[1:]
        if lines:
            parts.append("<p>%s</p>" % "<br>".join(e(l) for l in lines))
    return "\n".join(parts)


def page(r, all_rel, idx):
    title = clean_title(r["title"])
    artists = (r.get("artists") or "B Free").strip()
    artist_list = [a.strip() for a in re.split(r"\s*(?:&|,| and )\s*", artists) if a.strip()]
    kind = r.get("type") or "Single"
    year = r.get("year") or ""
    url = "%s/music/%s" % (SITE, r["slug"])
    cr = dict(r.get("credits") or {})
    cr.setdefault("featuring", featuring_from_title(r["title"]))
    cr.setdefault("producedBy", DEFAULT_PRODUCER)
    links = r.get("links") or {}
    vid = youtube_id(r.get("video"))

    is_album = kind.lower() in ("album", "ep")
    noun = "album" if kind.lower() == "album" else ("EP" if kind.lower() == "ep" else "single")
    by = " and ".join(e(a) for a in artist_list)
    intro = "%s is %s %s by %s%s%s." % (
        e(title), "an" if noun[0] in "aeiouAE" else "a", noun,
        by + (", the hip-hop and R&amp;B artist from Detroit" if artist_list == ["B Free"] else ", out of Detroit"),
        (", featuring " + e(cr["featuring"])) if cr.get("featuring") else "",
        (", released in " + e(year)) if year else "")
    desc = re.sub("<[^>]+>", "", intro).replace("&amp;", "&") + " Stream it, watch the video, and see the credits."

    facts = "".join("<li>%s</li>" % e(f) for f in [kind, " / ".join(GENRES.get(r["slug"], DEFAULT_GENRE)), "Detroit, MI", year] if f)
    streams = "".join(
        '<li><a class="stream-link" href="%s" target="_blank" rel="noopener">%s <span class="stream-arrow">&rarr;</span></a></li>' % (e(u), e(n))
        for n, u in links.items() if u)
    if vid:
        streams += '<li><a class="stream-link" href="%s" target="_blank" rel="noopener">Music video <span class="stream-arrow">&rarr;</span></a></li>' % e(r["video"])

    credit_rows = [("Artists" if len(artist_list) > 1 else "Artist", " & ".join(artist_list))]
    for key, label in (("featuring", "Featuring"), ("writtenBy", "Written by"), ("producedBy", "Produced by"),
                       ("label", "Label")):
        if cr.get(key):
            credit_rows.append((label, cr[key]))
    if year:
        credit_rows.append(("Released", year))
    credits = "".join("<li><span>%s</span><strong>%s</strong></li>" % (e(a), e(b)) for a, b in credit_rows)

    genius = r.get("genius") or GENIUS_ARTIST
    story = r.get("story")
    about = '<p class="rp-lede">%s</p>' % intro + ("".join("<p>%s</p>" % e(p) for p in story.split("\n\n") if p.strip()) if story else "")

    sections = []
    if vid:
        sections.append(
            '<section class="rp-sec"><p class="eyebrow">Official Video</p><h2 class="display">Watch</h2>'
            '<div class="rp-video"><iframe src="https://www.youtube-nocookie.com/embed/%s" title="%s by B Free, official video" '
            'loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></section>' % (vid, e(title)))
    sections.append(
        '<section class="rp-sec rp-two"><div class="rp-story"><p class="eyebrow">The Story</p><h2 class="display">About the %s</h2>%s</div>'
        '<div><p class="eyebrow">Credits</p><h2 class="display">Who made it</h2><ul class="rp-credits">%s</ul>%s</div></section>' % (
            "project" if is_album else "song", about, credits,
            "" if r.get("lyrics") else '<p class="rp-genius"><a href="%s" target="_blank" rel="noopener">Read the lyrics on Genius &rarr;</a></p>' % e(genius)))
    if r.get("lyrics"):
        sections.append('<section class="rp-sec"><p class="eyebrow">Lyrics</p><h2 class="display">%s Lyrics</h2><div class="rp-lyrics">%s</div></section>' % (
            e(title), lyrics_html(r["lyrics"])))

    others = [x for x in all_rel if x["slug"] != r["slug"]]
    start = idx % max(len(others), 1)
    more = (others[start:] + others[:start])[:4]
    more_html = "".join(
        '<a href="/music/%s"><img src="%s" alt="%s cover art" loading="lazy"><p>%s</p><small>%s</small></a>' % (
            x["slug"], e(x["image"]), e(clean_title(x["title"])), e(clean_title(x["title"])), e(" · ".join(v for v in [x.get("type"), x.get("year")] if v)))
        for x in more)

    ld = {
        "@context": "https://schema.org",
        "@type": "MusicAlbum" if is_album else "MusicRecording",
        "@id": url + "#release", "name": title, "url": url, "image": r["image"],
        "byArtist": [{"@type": "MusicGroup", "@id": ARTIST_ID, "name": "B Free"}] + [{"@type": "MusicGroup", "name": a} for a in artist_list if a != "B Free"],
        "genre": GENRES.get(r["slug"], DEFAULT_GENRE), "sameAs": [u for u in links.values() if u],
    }
    if year and re.match(r"^\d{4}$", str(year)):
        ld["datePublished"] = str(year)
    if is_album:
        ld["albumReleaseType"] = "https://schema.org/EPRelease" if kind.lower() == "ep" else "https://schema.org/AlbumRelease"
    if vid:
        ld["subjectOf"] = {"@type": "VideoObject", "name": title + " (Official Video)",
                           "description": "Official music video for %s by %s." % (title, " & ".join(artist_list)),
                           "embedUrl": "https://www.youtube.com/embed/" + vid,
                           "thumbnailUrl": "https://i.ytimg.com/vi/%s/hqdefault.jpg" % vid}
        if VIDEO_UPLOAD_DATES.get(vid):
            ld["subjectOf"]["uploadDate"] = VIDEO_UPLOAD_DATES[vid]
    page_title = "%s by %s | %s, Credits &amp; Stream" % (e(title), e(" & ".join(artist_list)), "Lyrics" if r.get("lyrics") else "Listen")

    return """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- Built by tools/build_release_pages.py from content.json. Edit content.json, then re-run it. -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-MJ7K2N85C2"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}(function(){{var z='';try{{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}}catch(e){{}}var us=!z||/^(US\/.+|Pacific\/Honolulu|America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Boise|Menominee|Indianapolis|Louisville|Puerto_Rico|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+))$/.test(z),c=null;try{{c=localStorage.getItem('bfree-cookies')}}catch(e){{}}window.__bfreeNonUS=!us;window.__bfreeAsk=!us&&!c;window.__bfreeHold=!us&&c!=='yes';if(window.__bfreeHold)gtag('consent','default',{{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}});}})();gtag('js',new Date());gtag('config','G-MJ7K2N85C2');</script>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="/">
  <title>{page_title}</title>
  <link rel="canonical" href="{url}">
  <meta name="description" content="{desc}">
  <link rel="icon" href="assets/favicon.ico" sizes="any">
  <link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
  <meta property="og:type" content="music.{ogtype}">
  <meta property="og:site_name" content="B Free">
  <meta property="og:title" content="{title} by {artistline}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#12100d">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css?v={ver}">
  <script type="application/ld+json">
{ld}
  </script>
</head>
<body data-page="release" data-slug="{slug}">
  <a class="skip-link" href="/music/{slug}#main">Skip to content</a>
  <header class="site-header" id="site-header"></header>

  <main id="main" class="page">
    <nav class="rp-crumbs" aria-label="Breadcrumb"><a href="/music">Music</a><span>/</span>{title}</nav>

    <section class="rp-hero">
      <img class="rp-cover" src="{image}" alt="{title} cover art">
      <div>
        <p class="eyebrow">{kind}{yeardot}</p>
        <h1 class="display rp-title">{title}</h1>
        <p class="rp-artist">{artistline}{featline}</p>
        <ul class="rp-facts">{facts}</ul>
        <ul class="stream-list">{streams}</ul>
      </div>
    </section>

    {sections}

    <div id="rp-lyrics-slot"></div>
    <section class="rp-sec rp-last">
      <p class="eyebrow">Keep Listening</p>
      <h2 class="display">More from B Free</h2>
      <div class="rp-more">{more}</div>
      <p class="rp-back"><a class="btn btn-ghost" href="/music">All music</a></p>
    </section>
  </main>

  <footer class="site-footer" id="site-footer"></footer>
  <script src="script.js?v={ver}"></script>
</body>
</html>
""".format(page_title=page_title, url=url, desc=e(desc), ogtype="album" if is_album else "song", title=e(title),
           image=e(r["image"]), ver=VERSION, ld=json.dumps(ld, indent=2, ensure_ascii=False), slug=r["slug"],
           kind=e(kind), yeardot=(" &middot; " + e(year)) if year else "",
           artistline=e(" & ".join(artist_list)),
           featline=(' <em>&middot; feat. %s</em>' % e(cr["featuring"])) if cr.get("featuring") else "",
           facts=facts, streams=streams, sections="\n    ".join(sections), more=more_html)


def write_sitemap(rel):
    core = [("/", "weekly", "1.0"), ("/music", "weekly", "0.8"), ("/about", "monthly", "0.8"),
            ("/store", "weekly", "0.7"), ("/contact", "yearly", "0.5")]
    rows = ['  <url><loc>%s%s</loc><changefreq>%s</changefreq><priority>%s</priority></url>' % (SITE, p, f, pr) for p, f, pr in core]
    rows += ['  <url><loc>%s/music/%s</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>' % (SITE, r["slug"]) for r in rel]
    with open(os.path.join(ROOT, "sitemap.xml"), "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s\n</urlset>\n' % "\n".join(rows))


def sync_admin_options(rel):
    path = os.path.join(ROOT, "admin", "config.yml")
    with open(path) as f:
        cfg = f.read()
    opts = "\n".join('                  - { label: %s, value: "%s" }' % (json.dumps(clean_title(r["title"]) + (" (" + str(r.get("year")) + ")" if r.get("year") else "")), r["slug"]) for r in rel)
    new = re.sub(r"(# RELEASE-OPTIONS-START).*?(\n[ \t]*# RELEASE-OPTIONS-END)", lambda m: m.group(1) + "\n" + opts + m.group(2), cfg, flags=re.S)
    if new != cfg:
        with open(path, "w") as f:
            f.write(new)


def current_version():
    with open(os.path.join(ROOT, "music.html")) as f:
        m = re.search(r"script\.js\?v=([\w-]+)", f.read())
    return m.group(1) if m else "1"


if __name__ == "__main__":
    with open(os.path.join(ROOT, "content.json")) as f:
        content = json.load(f)
    VERSION = current_version()
    rel = releases(content)
    os.makedirs(os.path.join(ROOT, "music"), exist_ok=True)
    keep = set()
    for i, r in enumerate(rel):
        name = r["slug"] + ".html"
        keep.add(name)
        with open(os.path.join(ROOT, "music", name), "w") as f:
            f.write(page(r, rel, i))
    for old in os.listdir(os.path.join(ROOT, "music")):
        if old.endswith(".html") and old not in keep:
            os.remove(os.path.join(ROOT, "music", old))
    write_sitemap(rel)
    sync_admin_options(rel)
    print("Built %d release pages in music/ and updated sitemap.xml" % len(rel))
