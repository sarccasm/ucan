import {readFile,writeFile} from 'node:fs/promises'
const routes=JSON.parse(await readFile('src/serviceRoutes.json','utf8'))
const site='https://ucan.group/'
for(const [suffix,template] of [['','index.html'],['-uk','uk.html']]){
  const html=await readFile('dist/'+template,'utf8')
  for(const {slug,uk,en} of routes){
    const title=suffix?uk:en
    const fullTitle=`${title} · UCAN`
    const desc=`${title} · UCAN. ${suffix?'Дізнайтеся, що входить у послугу, й підготуйте бриф.':'Explore the service scope and prepare a brief.'}`
    const file=`service-${slug}${suffix}.html`
    const enUrl=`${site}service-${slug}.html`
    const ukUrl=`${site}service-${slug}-uk.html`
    const selfUrl=suffix?ukUrl:enUrl
    const page=html
      .replace(/<title>.*?<\/title>/,`<title>${fullTitle}</title>`)
      .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${desc}">`)
      .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${selfUrl}">`)
      .replace(/<link rel="alternate" hreflang="en" href="[^"]*">/,`<link rel="alternate" hreflang="en" href="${enUrl}">`)
      .replace(/<link rel="alternate" hreflang="uk" href="[^"]*">/,`<link rel="alternate" hreflang="uk" href="${ukUrl}">`)
      .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/,`<link rel="alternate" hreflang="x-default" href="${enUrl}">`)
      .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${fullTitle}">`)
      .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${desc}">`)
      .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${selfUrl}">`)
      .replace(/<meta name="twitter:title" content="[^"]*">/,`<meta name="twitter:title" content="${fullTitle}">`)
      .replace(/<meta name="twitter:description" content="[^"]*">/,`<meta name="twitter:description" content="${desc}">`)
      .replace('<body>',`<body data-service="${slug}">`)
    await writeFile(`dist/${file}`,page)
  }
}

const pages=['','uk.html',...routes.flatMap(({slug})=>[
  `service-${slug}.html`,`service-${slug}-uk.html`,
])]
const entries=pages.map(page=>`  <url><loc>${site}${page}</loc></url>`).join('\n')
await writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`)
await writeFile('dist/robots.txt',`User-agent: *
Allow: /
Sitemap: ${site}sitemap.xml
`)
