#!/usr/bin/env bash
# SB_URL, SB_KEY, SITE ortam değişkenleriyle sitemap.xml üretir (yalnızca yayımlanmış haberler).
set -e
H=(-H "apikey: $SB_KEY")
{ echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
echo "<url><loc>$SITE/</loc></url>"
curl -sf "${H[@]}" "$SB_URL/rest/v1/categories?select=slug" | jq -r --arg s "$SITE" '.[]|"<url><loc>\($s)/?k=\(.slug)</loc></url>"'
curl -sf "${H[@]}" "$SB_URL/rest/v1/posts?select=slug,updated_at&status=eq.published&order=published_at.desc&limit=1000" | jq -r --arg s "$SITE" '.[]|"<url><loc>\($s)/?h=\(.slug)</loc><lastmod>\(.updated_at)</lastmod></url>"'
echo '</urlset>'; } > sitemap.xml.tmp && mv sitemap.xml.tmp sitemap.xml
