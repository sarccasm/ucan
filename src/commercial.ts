export const startingPrices = {
  web: 3000,
  telegram: 5000,
  crm: 5000,
  automation: 15000,
  support: 1299,
} as const

export const money = (amount:number, uk:boolean) =>
  new Intl.NumberFormat(uk?'uk-UA':'en-GB',{style:'currency',currency:'UAH',maximumFractionDigits:0}).format(amount)

export function startingPrice(key:keyof typeof startingPrices,uk:boolean){
  const price=money(startingPrices[key],uk)
  if(key==='support')return uk?`Супровід сайту · ${price} за місяць`:`Website support · ${price} per month`
  return uk?`Від ${price}`:`From ${price}`
}

const telegram=document.querySelector<HTMLMetaElement>('meta[name="ucan-telegram"]')?.content.trim()
export const telegramURL=telegram&&/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\/?$/.test(telegram)?telegram:undefined
