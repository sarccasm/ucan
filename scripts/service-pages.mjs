import {readFile,writeFile} from 'node:fs/promises'
const routes=JSON.parse(await readFile('src/serviceRoutes.json','utf8'))
for(const [suffix,template] of [['','index.html'],['-uk','uk.html']]){
  const html=await readFile('dist/'+template,'utf8')
  for(const {slug,uk,en} of routes){
    const title=suffix?uk:en
    const page=html.replace(/<title>.*?<\/title>/,`<title>${title} · UCAN</title>`)
      .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${title} · UCAN. ${suffix?'Дізнайтеся, що входить у послугу, й підготуйте бриф.':'Explore the service scope and prepare a brief.'}">`)
      .replace('<body>',`<body data-service="${slug}">`)
    await writeFile(`dist/service-${slug}${suffix}.html`,page)
  }
}
