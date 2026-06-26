// ========== DEMO DATA ==========
const DEMO_CATEGORIES = ['Подшипники','Крепёж','Электрика','Уплотнения','Фильтры','Приводные ремни'];

const DEMO_ITEMS = [
  {id:1,article:'ПШ-6205',name:'Подшипник шариковый 6205-2RS',cat:'Подшипники',unit:'шт',qty:45,min:10,price:320},
  {id:2,article:'ПШ-6308',name:'Подшипник шариковый 6308-ZZ',cat:'Подшипники',unit:'шт',qty:8,min:10,price:580},
  {id:3,article:'БЛ-М10',name:'Болт М10×50 оцинк.',cat:'Крепёж',unit:'шт',qty:500,min:100,price:12},
  {id:4,article:'ГК-М10',name:'Гайка М10 оцинк.',cat:'Крепёж',unit:'шт',qty:480,min:100,price:8},
  {id:5,article:'ШБ-М10',name:'Шайба М10 оцинк.',cat:'Крепёж',unit:'шт',qty:60,min:100,price:5},
  {id:6,article:'АВ-25А',name:'Автоматический выключатель 25А',cat:'Электрика',unit:'шт',qty:12,min:5,price:890},
  {id:7,article:'КБ-3×2.5',name:'Кабель ВВГнг 3×2.5',cat:'Электрика',unit:'м',qty:3,min:50,price:85},
  {id:8,article:'МК-40',name:'Манжета 40×62×8 NBR',cat:'Уплотнения',unit:'шт',qty:25,min:15,price:145},
  {id:9,article:'СР-50',name:'Сальник 50×72×10',cat:'Уплотнения',unit:'шт',qty:4,min:10,price:210},
  {id:10,article:'ФМ-01',name:'Фильтр масляный ФМ-200',cat:'Фильтры',unit:'шт',qty:18,min:5,price:450},
  {id:11,article:'ФВ-02',name:'Фильтр воздушный ФВ-300',cat:'Фильтры',unit:'шт',qty:7,min:5,price:380},
  {id:12,article:'РП-А100',name:'Ремень приводной A-1000',cat:'Приводные ремни',unit:'шт',qty:6,min:4,price:520},
];

const DEMO_WAREHOUSES = [
  {id:1,name:'Основной склад',resp:'Петров А.В.',addr:'Корпус 1, помещение 3'},
  {id:2,name:'Склад цеха №2',resp:'Сидорова М.К.',addr:'Корпус 2, помещение 7'},
];

const DEMO_PROJECTS = [
  {id:1,name:'Ремонт конвейера Л-5',status:'active',start:'2026-05-10',end:'2026-07-15'},
  {id:2,name:'ТО компрессора К-200',status:'active',start:'2026-06-01',end:'2026-06-30'},
  {id:3,name:'Модернизация линии А3',status:'planned',start:'2026-08-01',end:'2026-10-01'},
  {id:4,name:'Замена электропроводки',status:'completed',start:'2026-03-01',end:'2026-05-20'},
];

const DEMO_RECEIPTS = [
  {id:1,date:'2026-06-15',supplier:'ООО "ПромСнаб"',warehouse:1,lines:[{itemId:1,qty:20,price:320},{itemId:3,qty:200,price:12}],status:'done'},
  {id:2,date:'2026-06-20',supplier:'АО "ЭлектроМир"',warehouse:1,lines:[{itemId:6,qty:10,price:890},{itemId:7,qty:100,price:85}],status:'done'},
  {id:3,date:'2026-06-24',supplier:'ИП Козлов',warehouse:2,lines:[{itemId:10,qty:10,price:450},{itemId:11,qty:5,price:380}],status:'done'},
];

const DEMO_WRITEOFFS = [
  {id:1,date:'2026-06-18',projectId:1,executor:'Иванов И.И.',lines:[{itemId:1,qty:5},{itemId:3,qty:40}],status:'done'},
  {id:2,date:'2026-06-22',projectId:2,executor:'Козлов С.А.',lines:[{itemId:10,qty:3},{itemId:12,qty:2}],status:'done'},
  {id:3,date:'2026-06-25',projectId:1,executor:'Иванов И.И.',lines:[{itemId:8,qty:4},{itemId:9,qty:3}],status:'done'},
];

const DEMO_USERS = [
  {id:1,fio:'Администратор Системы',login:'admin',pass:'admin',role:'admin',active:true},
  {id:2,fio:'Петров Алексей Владимирович',login:'petrov',pass:'petrov',role:'storekeeper',active:true},
  {id:3,fio:'Иванов Игорь Иванович',login:'ivanov',pass:'ivanov',role:'master',active:true},
  {id:4,fio:'Директорова Мария Петровна',login:'director',pass:'director',role:'manager',active:true},
];

const ROLE_NAMES = {admin:'Администратор',storekeeper:'Кладовщик',master:'Мастер',manager:'Руководитель'};

const DEMO_OPS = [
  {type:'in',text:'Поступление от ООО "ПромСнаб"',date:'15.06.2026'},
  {type:'out',text:'Списание на конвейер Л-5',date:'18.06.2026'},
  {type:'in',text:'Поступление от АО "ЭлектроМир"',date:'20.06.2026'},
  {type:'out',text:'Списание на компрессор К-200',date:'22.06.2026'},
  {type:'in',text:'Поступление от ИП Козлов',date:'24.06.2026'},
  {type:'out',text:'Списание на конвейер Л-5',date:'25.06.2026'},
];
