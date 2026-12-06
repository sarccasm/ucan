type Step = { system: string; action: string; result: string }
type Workflow = { label: string; intro: string; goal: string; steps: [Step, Step, Step] }

export const workflows: Record<'en' | 'uk', Workflow[]> = {
  en: [
    {label:'Sales enquiries',intro:'Follow a demo enquiry from the customer’s first click to the person who can help.',
      goal:'Connect website enquiries to CRM and automatically assign a follow-up owner.',
      steps:[
        {system:'Website',action:'A customer requests a quote',result:'The form captures their request and checks that the required details are present.'},
        {system:'CRM',action:'The enquiry becomes a lead',result:'The integration creates a CRM record and keeps the customer’s request attached.'},
        {system:'Sales team',action:'A person takes ownership',result:'The sales team gets a follow-up task with the enquiry and a link to the CRM record.'},
      ]},
    {label:'Operations',intro:'Follow an internal request from intake to the right team.',
      goal:'Route incoming requests automatically and remove duplicate data entry.',
      steps:[
        {system:'Request form',action:'A colleague submits a request',result:'One form captures the details the receiving team needs.'},
        {system:'Automation',action:'Rules choose the right queue',result:'The request category determines which team owns the task.'},
        {system:'Team workspace',action:'The team receives an actionable task',result:'The task arrives with all the original details and a named owner.'},
      ]},
    {label:'Analytics',intro:'Trace how marketing activity and sales outcomes turn into one report.',
      goal:'Connect marketing activity to CRM outcomes in a shared performance report.',
      steps:[
        {system:'Website',action:'A visitor arrives through a campaign',result:'The enquiry includes a campaign identifier so the source can be attributed.'},
        {system:'CRM',action:'The lead reaches a sales outcome',result:'The team records the outcome against the original lead.'},
        {system:'Dashboard',action:'The business can compare channels',result:'The report combines lead sources and outcomes so the team can compare qualified enquiries.'},
      ]},
  ],
  uk: [
    {label:'Заявки й продажі',intro:'Простежте шлях тестової заявки від першого кліку до людини, яка відповість клієнту.',
      goal:'З’єднати заявки із сайту з CRM і автоматично призначати відповідального за подальший контакт.',
      steps:[
        {system:'Сайт',action:'Клієнт залишає заявку',result:'Форма збирає запит клієнта й перевіряє, чи всі обов’язкові дані заповнені.'},
        {system:'CRM',action:'Заявка стає лідом',result:'Інтеграція створює запис у CRM і додає до нього запит клієнта.'},
        {system:'Відділ продажів',action:'З’являється відповідальний',result:'Менеджер отримує завдання зв’язатися з клієнтом, опис запиту й посилання на запис у CRM.'},
      ]},
    {label:'Операції',intro:'Подивіться, як внутрішній запит потрапляє до потрібної команди.',
      goal:'Автоматично розподіляти внутрішні запити й усунути повторне введення даних.',
      steps:[
        {system:'Форма запиту',action:'Працівник надсилає запит',result:'Єдина форма збирає дані, які потрібні команді для роботи.'},
        {system:'Автоматизація',action:'Правила спрямовують запит',result:'Категорія запиту визначає, яка команда опрацює завдання.'},
        {system:'Робочий простір',action:'Команда отримує завдання',result:'У завданні вже є всі дані запиту та ім’я відповідального.'},
      ]},
    {label:'Аналітика',intro:'Подивіться, як дані з реклами та продажів сходяться в одному звіті.',
      goal:'Поєднати рекламні джерела з результатами в CRM і бачити їх у спільному звіті.',
      steps:[
        {system:'Сайт',action:'Відвідувач переходить із реклами',result:'Разом із заявкою зберігається мітка кампанії, щоб можна було визначити джерело.'},
        {system:'CRM',action:'Менеджер фіксує результат',result:'Результат продажу прив’язується до заявки, з якої почалася робота.'},
        {system:'Звіт',action:'Команда порівнює канали',result:'У звіті видно, які джерела приводять заявки, що відповідають критеріям відділу продажів.'},
      ]},
  ],
}
