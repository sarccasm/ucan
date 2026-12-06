const telegram=document.querySelector<HTMLMetaElement>('meta[name="ucan-telegram"]')?.content.trim()
export const telegramURL=telegram&&/^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\/?$/.test(telegram)?telegram:undefined
