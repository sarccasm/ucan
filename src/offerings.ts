export const offerings = {
  uk: {
    intro: 'Від сайту для першої заявки до системи, у якій команда бачить звернення, отримує сповіщення й веде клієнтів у CRM.',
    items: [
      ['Розробка сайтів', 'Створюємо адаптивний сайт, який пояснює вашу пропозицію та допомагає клієнту залишити заявку. За потреби підключаємо Telegram або CRM, щоб звернення одразу потрапляло в роботу.'],
      ['Домен і запуск', 'Допомагаємо зареєструвати домен .cv.ua, підключити його до сайту й підготувати сайт до запуску. Домен клієнт надалі продовжує самостійно через реєстратора.'],
      ['Telegram-боти для заявок', 'Передаємо заявки із сайту в Telegram. Команда отримує повідомлення з даними звернення й може швидко взяти його в роботу. За потреби бот створює запис у CRM.'],
      ['Telegram-боти зі ШІ', 'Створюємо бота, який відповідає на типові запитання за погодженими матеріалами, уточнює потребу клієнта й передає звернення команді.'],
      ['Налаштування та інтеграція CRM', 'Налаштовуємо воронку, етапи, поля й відповідальних. З’єднуємо CRM із сайтом або Telegram-ботом. Для комплексного впровадження автоматизуємо розподіл заявок, завдання й нагадування.'],
      ['Правки й обслуговування', 'У перші 14 днів після запуску вносимо правки в межах погодженого функціоналу. У супроводі оновлюємо тексти, фото, ціни й контакти, стежимо за працездатністю сайту та виправляємо технічні помилки. Окремо супроводжуємо Telegram-ботів, ботів зі ШІ та CRM. Нові сторінки, функції й редизайн узгоджуємо окремо.'],
    ],
    packageTitle: 'Пакети для запуску',
    packages: [
      {name:'START', title:'Сайт', body:'Покажіть свої послуги й дайте клієнту зрозумілий спосіб залишити заявку.', goal:'Пакет START. Потрібен сайт із формою заявки.'},
      {name:'BUSINESS', title:'Сайт і Telegram-бот', body:'Приймайте заявки на сайті й отримуйте сповіщення в Telegram.', goal:'Пакет BUSINESS. Потрібні сайт і Telegram-бот для отримання заявок.'},
      {name:'PREMIUM AI', title:'Сайт і Telegram-бот зі ШІ', body:'Додайте до сайту помічника, який відповідає на типові запитання й передає звернення команді.', goal:'Пакет PREMIUM AI. Потрібні сайт і Telegram-бот зі ШІ.'},
    ],
    action:'Додати до брифу',
    terms:'Хостинг, домен, ліцензії CRM, сторонні сервіси й використання ШІ оплачуються окремо.',
  },
  en: {
    intro: 'Start with a website that captures enquiries, or connect it to a workflow where your team gets notified and manages customers in CRM.',
    items: [
      ['Website development', 'We build responsive websites that explain what you offer and make it easy for customers to enquire. We can connect the form to Telegram or CRM so your team can act on new requests.'],
      ['Domain and launch', 'We help register a .cv.ua domain, connect it to your site and prepare for launch. You then renew the domain directly with your registrar.'],
      ['Telegram enquiry bots', 'Send website enquiries to Telegram so your team can see the request and act on it. The bot can also create a CRM record when an integration is included.'],
      ['AI-powered Telegram bots', 'We build bots that answer common questions using approved materials, clarify what the customer needs and pass the request to your team.'],
      ['CRM setup and integration', 'We configure pipelines, stages, fields and owners, then connect your CRM to your website or Telegram bot. A full rollout can include automated routing, tasks and reminders.'],
      ['Updates and ongoing support', 'For the first 14 days after launch we make revisions within the agreed scope. Ongoing website support covers content, photos, prices and contact details, uptime checks and technical fixes. We also support Telegram bots, AI bots and CRM. New pages, features and redesigns have a separate scope.'],
    ],
    packageTitle: 'Launch packages',
    packages: [
      {name:'START', title:'Website', body:'Showcase your services and give customers a clear way to enquire.', goal:'START package. A website with an enquiry form.'},
      {name:'BUSINESS', title:'Website and Telegram bot', body:'Capture website enquiries and get notified in Telegram.', goal:'BUSINESS package. A website and a Telegram enquiry bot.'},
      {name:'PREMIUM AI', title:'Website and AI-powered Telegram bot', body:'Add an assistant that answers common questions and passes enquiries to your team.', goal:'PREMIUM AI package. A website and an AI-powered Telegram bot.'},
    ],
    action:'Add to brief',
    terms:'Hosting, domains, CRM licences, third-party services and AI usage are billed separately.',
  },
}
