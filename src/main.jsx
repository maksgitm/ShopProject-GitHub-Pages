import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  AudioLines, Headphones, Heart, ShoppingBag, Search, Menu, X, Plus, Minus,
  ChevronDown, SlidersHorizontal, Watch, BatteryCharging, House, Truck,
  ShieldCheck, Headset, Phone, Mail, MapPin, Clock, CheckCircle2, Download,
  Moon, Sun, Settings, Wifi, Wrench, Star, UserRound,
} from 'lucide-react'
import { products, categories, plans, features, faq, money, servicesList } from './data'
import hero from './assets/hero.jpg'
import headphonesPhoto from './assets/headphones.jpg'
import homePhoto from './assets/home.jpg'
import speakerPhoto from './assets/speaker.jpg'
import './style.css'

const nav = [['/', 'Главная'], ['/catalog', 'Каталог'], ['/services', 'Услуги'], ['/loyalty', 'Программа лояльности'], ['/about', 'О нас'], ['/contacts', 'Контакты']]
const pageTitles = { '/': 'Главная', '/catalog': 'Каталог', '/services': 'Услуги', '/loyalty': 'Программа лояльности', '/about': 'О нас', '/contacts': 'Контакты', '/account': 'Личный кабинет' }
const categoryIcons = { 'Аудио': Headphones, 'Гаджеты': Watch, 'Аксессуары': BatteryCharging, 'Услуги': House }
const serviceIcons = { setup: House, install: Wrench, diagnostics: Settings, remote: Wifi }
const route = () => {
  const current = window.location.hash.slice(1)
  return current.startsWith('/') ? current : '/'
}
const productById = Object.fromEntries(products.map((product) => [product.id, product]))
const maxQuantity = 99
const catalogCategories = categories.filter((category) => category !== 'Услуги')
const pickupAddress = 'г. Москва, ул. Большая Семёновская, д. 45'
const contactPhone = '+7 (495) 123-45-67'
const contactEmail = 'info@electrobuy.ru'
const workingHours = 'Пн–пт, 09:00–18:00'

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

function useStoredState(key, initial, read = (value) => value) {
  const [value, setValue] = useState(() => read(readStorage(key, initial)))
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
  }, [key, value])
  return [value, setValue]
}

function Brand() {
  return <a className="brand" href="#/" aria-label="ElectroBuy — главная страница">
    <span className="brand-icon" aria-hidden="true"><AudioLines size={22} /></span>
    <span>Electro<span>Buy</span></span>
  </a>
}

function Header({ page, favorites, quantity, openCart, theme, toggleTheme }) {
  const [menu, setMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  function submitSearch(event) {
    event.preventDefault()
    const query = searchQuery.trim()
    if (query) window.location.hash = '/catalog?' + new URLSearchParams({ q: query }).toString()
  }
  useEffect(() => {
    const closeOnWideScreen = () => {
      if (window.matchMedia('(min-width: 761px)').matches) setMenu(false)
    }
    window.addEventListener('resize', closeOnWideScreen)
    return () => window.removeEventListener('resize', closeOnWideScreen)
  }, [])

  return <header className="header">
    <div className="wrap header-inner">
      <Brand />
      <nav className={menu ? 'navigation is-open' : 'navigation'} aria-label="Основное меню" id="site-nav">
        {nav.map(([url, label]) => <a key={url} href={'#' + url} aria-current={page === url ? 'page' : undefined} onClick={() => setMenu(false)}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <form className="site-search" role="search" aria-label="Поиск по сайту" onSubmit={submitSearch}>
          <Search size={18} aria-hidden="true" />
          <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Поиск по сайту" aria-label="Поиск товаров по сайту" />
          <button type="submit" aria-label="Найти">Найти</button>
        </form>
        <button className="icon-btn theme-toggle" onClick={toggleTheme} aria-label={theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему'} aria-pressed={theme === 'dark'} title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <a className="icon-btn" href="#/catalog?favorites=1" aria-label={'Избранное, товаров: ' + favorites} title="Избранное"><Heart size={21} />{favorites > 0 && <span className="counter">{favorites}</span>}</a>
        <button className="button dark bag-button" onClick={openCart} aria-label={'Открыть корзину, товаров: ' + quantity} title="Корзина"><ShoppingBag size={19} aria-hidden="true" /><span className="bag-count" aria-hidden="true">{quantity}</span></button>
        <a className="icon-btn account-link" href="#/account" aria-label="Личный кабинет" title="Личный кабинет"><UserRound size={20} /></a>
        <button className="icon-btn menu-button" aria-label={menu ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu((open) => !open)}>{menu ? <X size={23} /> : <Menu size={23} />}</button>
      </div>
    </div>
  </header>
}

function ProductCard({ product, favorites, toggleFavorite, add, showProduct }) {
  const favorite = favorites.includes(product.id)
  return <article className="product-card" aria-label={product.name + ", " + product.kind + ", цена " + money(product.price)}>
    <div className="product-media">
      <button className="product-image" onClick={() => showProduct(product)} aria-label={'Открыть подробную информацию о товаре ' + product.name + '. ' + product.kind + '. ' + product.description + ' Цена ' + money(product.price) + '. Характеристики: ' + product.specs.map(([name, value]) => name + ' — ' + value).join(', ')}>
        <img src={product.image} alt={product.name + '. ' + product.kind + '. Категория: ' + product.category + '. ' + product.description + ' Характеристики: ' + product.specs.map(([name, value]) => name + ': ' + value).join('; ') + '. Цена: ' + money(product.price)} loading="lazy" width="500" height="500" />
      </button>
      {(product.old || product.fresh) && <span className={'product-tag ' + (product.old ? 'discount' : '')}>{product.old ? '−' + Math.round((1 - product.price / product.old) * 100) + '%' : 'Новинка'}</span>}
      <button className={'icon-btn favorite ' + (favorite ? 'selected' : '')} onClick={() => toggleFavorite(product.id)} aria-label={(favorite ? 'Убрать из избранного: ' : 'В избранное: ') + product.name} aria-pressed={favorite}><Heart size={19} /></button>
    </div>
    <div className="product-body">
      <p className="product-kind">{product.kind}</p>
      <h3><button onClick={() => showProduct(product)}>{product.name}</button></h3>
      <p className="product-rating"><Star size={14} fill="currentColor" aria-hidden="true" /> 5,0 · отзыв с фото</p>
      <div className="product-bottom">
        <div className="prices"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div>
        <button className="icon-btn add-button" title="В корзину" aria-label={'Добавить в корзину: ' + product.name} onClick={() => add(product.id)}><ShoppingBag size={19} /></button>
      </div>
    </div>
  </article>
}

function Home({ cardProps, openRequest }) {
  return <div className="home-page">
    <div className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-image" src={hero} alt="Главный баннер интернет-магазина ElectroBuy" fetchPriority="high" />
        <div className="hero-copy">
          <p className="hero-label">Гаджеты и аксессуары</p>
          <h1 id="hero-title">Техника для<br />вашего ритма</h1>
          <p className="hero-description">Наушники, смарт-часы и аксессуары для работы, отдыха и умного дома.</p>
          <a className="button primary" href="#/catalog">Перейти в каталог</a>
        </div>
        <button className="hero-product" onClick={() => cardProps.showProduct(products[0])} aria-label={'Подробнее о ' + products[0].name}>
          <span>{products[0].name}</span><small>{money(products[0].price)}</small>
        </button>
      </section>
      <section className="benefits" id="advantages" aria-label="Преимущества магазина">
        {[[Truck, 'Доставка', 'По Москве и в регионы'], [ShieldCheck, 'Гарантия', 'От 12 месяцев на технику'], [Headset, 'Поддержка', 'Подбор и настройка техники']].map(([Icon, title, description]) => <div className="benefit" key={title}>
          <span className="benefit-icon" aria-hidden="true"><Icon size={23} /></span><div><h2>{title}</h2><p>{description}</p></div>
        </div>)}
      </section>
      <section className="section" id="popular">
        <div className="section-heading"><h2>Популярные товары</h2><a href="#/catalog" className="button outline">Весь каталог</a></div>
        <div className="product-grid">{products.filter((product) => product.popular && product.category !== 'Услуги').map((product) => <ProductCard key={product.id} product={product} {...cardProps} />)}</div>
      </section>
      <section className="section">
        <div className="section-heading"><h2>Категории</h2></div>
        <div className="category-grid">{categories.slice(1).map((category) => {
          const Icon = categoryIcons[category]
          const destination = category === 'Услуги' ? '#/services' : '#/catalog?' + new URLSearchParams({ category })
          return <a className="category-card" href={destination} key={category}><Icon size={27} aria-hidden="true" /><span>{category}</span></a>
        })}</div>
      </section>
      <section className="section faq" id="faq">
        <div className="faq-heading"><h2>Вопросы и ответы</h2><button className="button outline" onClick={() => openRequest({})}>Оставить заявку</button></div>
        <div className="faq-list" aria-label="Часто задаваемые вопросы">{faq.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
      </section>
    </div>
  </div>
}

function Breadcrumb({ label }) {
  return <nav aria-label="Хлебные крошки" className="breadcrumb"><a href="#/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">{label}</span></nav>
}

const defaultSort = 'popular'
const flags = [['popular', 'Популярные'], ['fresh', 'Новинки'], ['old', 'Со скидкой']]
function Catalog({ params, cardProps }) {
  const favoritesOnly = params.has('favorites')
  const categoryParam = params.get('category')
  const initialCategory = catalogCategories.includes(categoryParam) ? categoryParam : 'Все'
  const [category, setCategory] = useState(initialCategory)
  const [query, setQuery] = useState(params.get('q') || '')
  const [sort, setSort] = useState(defaultSort)
  const [tags, setTags] = useState([])
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [serverProductIds, setServerProductIds] = useState(null)
  const invalidRange = min !== '' && max !== '' && Number(min) > Number(max)
  const term = query.trim().toLocaleLowerCase('ru')

  // При запущенном Go API сервер выполняет первичный поиск. Без него работает локальный фильтр.
  useEffect(() => {
    const controller = new AbortController()
    setServerProductIds(null)
    const searchParams = new URLSearchParams()
    if (category !== 'Все') searchParams.set('category', category)
    if (term) searchParams.set('q', term)
    fetch('/api/products?' + searchParams.toString(), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Каталог API недоступен')
        return response.json()
      })
      .then((data) => setServerProductIds(new Set(data.items.map((item) => item.id))))
      .catch((error) => {
        if (error.name !== 'AbortError') setServerProductIds(null)
      })
    return () => controller.abort()
  }, [category, term])

  const filtered = products.filter((product) => product.category !== 'Услуги' &&
    (serverProductIds === null || serverProductIds.has(product.id)) &&
    (!favoritesOnly || cardProps.favorites.includes(product.id)) &&
    (category === 'Все' || product.category === category) &&
    (tags.length === 0 || tags.some((tag) => product[tag])) &&
    (min === '' || product.price >= Number(min)) && (max === '' || product.price <= Number(max)) &&
    [product.name, product.category, product.kind, product.description].join(' ').toLocaleLowerCase('ru').includes(term)
  ).sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price
    if (sort === 'price-desc') return b.price - a.price
    if (sort === 'new') return b.date - a.date
    return Number(Boolean(b.popular)) - Number(Boolean(a.popular))
  })
  function reset() {
    setCategory('Все')
    setQuery('')
    setSort(defaultSort)
    setTags([])
    setMin('')
    setMax('')
  }
  return <div className="wrap inner-page">
    <Breadcrumb label={favoritesOnly ? 'Избранное' : 'Каталог'} />
    <div className="page-heading"><h1>{favoritesOnly ? 'Избранное' : 'Каталог'}</h1><p>{favoritesOnly ? 'Товары, которые вы сохранили.' : 'Гаджеты и аксессуары для работы, отдыха и дома.'}</p></div>
    <div className="catalog-tabs" role="group" aria-label="Категории каталога">
      {catalogCategories.map((item) => <button className="pill" key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}
    </div>
    <div className="catalog-layout" aria-label="Каталог товаров и фильтры">
      <aside className="filters" aria-label="Фильтры каталога">
        <div className="filter-heading"><h2><SlidersHorizontal size={17} aria-hidden="true" /> Фильтры</h2><button className="text-button" onClick={reset}>Сбросить</button></div>
        <fieldset><legend>Подборки</legend>{flags.map(([key, label]) => <label className="checkbox" key={key}><input type="checkbox" checked={tags.includes(key)} onChange={({ target }) => setTags((current) => target.checked ? [...current, key] : current.filter((item) => item !== key))} />{label}</label>)}</fieldset>
        <fieldset><legend>Цена, ₽</legend><div className="range">
          <input type="number" min="0" step="1" placeholder="От" aria-label="Цена от" value={min} onChange={(event) => setMin(event.target.value === '' ? '' : Math.max(0, event.target.valueAsNumber))} />
          <input type="number" min="0" step="1" placeholder="До" aria-label="Цена до" value={max} onChange={(event) => setMax(event.target.value === '' ? '' : Math.max(0, event.target.valueAsNumber))} />
        </div>{invalidRange && <small className="field-error" role="alert">Цена «от» выше цены «до».</small>}</fieldset>
      </aside>
      <section aria-label="Результаты поиска товаров">
        <div className="catalog-controls">
          <label className="search"><Search size={19} aria-hidden="true" /><input type="search" aria-label="Поиск по каталогу" placeholder="Поиск по каталогу" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <label className="sort"><select aria-label="Сортировка" value={sort} onChange={(event) => setSort(event.target.value)}><option value="popular">По популярности</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="new">Сначала новинки</option></select><ChevronDown size={16} aria-hidden="true" /></label>
        </div>
        <p className="result-count" role="status">Найдено позиций: {filtered.length}</p>
        {filtered.length > 0 ? <div className="product-grid catalog-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} {...cardProps} />)}</div> :
          <div className="empty"><Search size={34} aria-hidden="true" /><h2>{favoritesOnly && !cardProps.favorites.length ? 'В избранном пока пусто' : 'Ничего не найдено'}</h2>
            <p>{favoritesOnly && !cardProps.favorites.length ? 'Нажмите на сердечко в карточке, чтобы сохранить товар.' : 'Попробуйте изменить запрос или сбросить фильтры.'}</p>
            {favoritesOnly && !cardProps.favorites.length ? <a className="button primary" href="#/catalog">Открыть каталог</a> : <button className="button outline" onClick={reset}>Сбросить фильтры</button>}
          </div>}
      </section>
    </div>
  </div>
}

function Services({ openRequest }) {
  return <div className="wrap inner-page services-page">
    <Breadcrumb label="Услуги" />
    <div className="page-heading"><h1>Услуги</h1><p>Помогаем подключить устройства, настроить умный дом и разобраться с техникой.</p></div>
    <section className="service-grid" aria-label="Список услуг">
      {servicesList.map((service) => {
        const Icon = serviceIcons[service.id] || Settings
        return <article className="service-card" key={service.id}>
          <span className="service-icon"><Icon size={24} aria-hidden="true" /></span>
          <h2>{service.name}</h2><p>{service.description}</p>
          <div className="service-meta"><span>{service.duration}</span><strong>{money(service.price)}</strong></div>
          <button className="button outline" onClick={() => openRequest({ service })}>Заказать услугу</button>
        </article>
      })}
    </section>
    <section className="section tariffs" id="tariffs">
      <div className="section-heading"><div><h2>Тарифы поддержки</h2><p>Сравните планы по сроку поддержки, числу устройств и выездам мастера.</p></div></div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Сравнение тарифов поддержки">
        <table>
          <thead><tr><th scope="col">Что входит</th>{plans.map((plan) => <th scope="col" key={plan.id} className={plan.id === 'standard' ? 'featured' : ''}>{plan.name}<strong>{money(plan.price)}</strong></th>)}</tr></thead>
          <tbody>{features.map((feature, index) => <tr key={feature}><th scope="row">{feature}</th>{plans.map((plan) => <td key={plan.id} className={plan.id === 'standard' ? 'featured' : ''}>{plan.values[index]}</td>)}</tr>)}</tbody>
          <tfoot><tr><th scope="row">Заявка на тариф</th>{plans.map((plan) => <td key={plan.id} className={plan.id === 'standard' ? 'featured' : ''}><button className={'button ' + (plan.id === 'standard' ? 'primary' : 'outline')} onClick={() => openRequest({ plan })} aria-label={'Выбрать тариф ' + plan.name}>Выбрать</button></td>)}</tr></tfoot>
        </table>
      </div>
    </section>
  </div>
}

function Contacts({ openRequest }) {
  const contacts = [
    [MapPin, 'Адрес пункта самовывоза', pickupAddress, null],
    [Phone, 'Рабочий телефон', contactPhone, 'tel:+74951234567'],
    [Clock, 'Время работы', workingHours, null],
    [Mail, 'Электронная почта', contactEmail, 'mailto:' + contactEmail],
  ]
  return <div className="wrap inner-page">
    <Breadcrumb label="Контакты" />
    <div className="page-heading"><h1>Контакты</h1><p>Заберите заказ самостоятельно или свяжитесь с нами в рабочее время.</p></div>
    <div className="contact-layout">
      <section className="contact-list" aria-label="Контактная информация">
        {contacts.map(([Icon, label, value, href]) => <div key={label} className="contact-row"><span className="benefit-icon" aria-hidden="true"><Icon size={23} /></span><div><h2>{label}</h2>{href ? <a href={href}>{value}</a> : <p>{value}</p>}{label === 'Рабочий телефон' && <small>Звонить в рабочее время.</small>}</div></div>)}
      </section>
      <section className="feedback-panel"><Headset size={34} aria-hidden="true" /><h2>Обратная связь</h2><p>Подготовьте заявку на консультацию, заказ или настройку оборудования.</p><button className="button primary" onClick={() => openRequest({})}>Оставить заявку</button></section>
    </div>
    <section className="pickup-section" aria-labelledby="pickup-title">
      <div><p className="section-eyebrow">Самовывоз</p><h2 id="pickup-title">Пункт выдачи в Москве</h2><p>Заберите оформленный заказ по адресу: {pickupAddress}. Перед поездкой уточните готовность заказа.</p>
        <a className="map-link" href="https://yandex.ru/maps/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D1%83%D0%BB.%20%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%B0%D1%8F%20%D0%A1%D0%B5%D0%BC%D1%91%D0%BD%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F%2C%2045" target="_blank" rel="noreferrer">Открыть маршрут в Яндекс Картах</a>
      </div>
      <div className="pickup-map" role="region" aria-label="Яндекс Карта пункта самовывоза">
        <iframe title="Яндекс Карты — пункт самовывоза на Большой Семёновской улице" src="https://yandex.ru/map-widget/v1/?ll=37.7175%2C55.7821&z=16&pt=37.7175%2C55.7821%2Cpm2rdm" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      </div>
    </section>
    <section className="contact-details section" aria-labelledby="contact-help-title">
      <div className="page-heading"><p className="section-eyebrow">Мы на связи</p><h2 id="contact-help-title">Чем мы можем помочь</h2><p>Команда ElectroBuy поможет с выбором техники, оформлением заказа и вопросами после покупки.</p></div>
      <div className="contact-info-grid" aria-label="Способы связи и поддержки">
        <article className="info-card"><Phone aria-hidden="true"/><h3>Консультация перед покупкой</h3><p>Расскажите, для каких задач выбираете устройство. Поможем сравнить характеристики, подобрать совместимые аксессуары и сориентируем по доступным вариантам.</p><a href="tel:+74951234567">Позвонить: {contactPhone}</a></article>
        <article className="info-card"><Truck aria-hidden="true"/><h3>Доставка и получение</h3><p>Уточните состояние заказа, удобный способ получения и ориентировочные сроки доставки. Для самовывоза рекомендуем заранее подтвердить готовность заказа.</p><a href="mailto:info@electrobuy.ru">Написать по электронной почте</a></article>
        <article className="info-card"><ShieldCheck aria-hidden="true"/><h3>Гарантия и обслуживание</h3><p>Подскажем, какие документы понадобятся для обращения по гарантии, и поможем организовать диагностику или настройку приобретённого устройства.</p><a href="#/services">Посмотреть услуги</a></article>
        <article className="info-card"><Headset aria-hidden="true"/><h3>Поддержка после покупки</h3><p>Если возникли вопросы с подключением, приложением или настройками, опишите ситуацию в заявке. Специалист уточнит детали и предложит дальнейшие шаги.</p><a href="mailto:info@electrobuy.ru">Связаться с поддержкой</a></article>
      </div>
      <div className="contact-note"><h3>Как быстрее получить ответ</h3><p>В сообщении укажите модель устройства, удобный способ обратной связи и кратко опишите вопрос. Если обращаетесь по уже оформленному заказу, добавьте его номер. Не отправляйте пароли, коды подтверждения и данные банковских карт.</p></div>
    </section>
  </div>
}

function Loyalty() {
  return <div className="wrap inner-page loyalty-page">
    <Breadcrumb label="Программа лояльности" />
    <div className="page-heading"><p className="section-eyebrow">Больше преимуществ</p><h1>Программа лояльности ElectroBuy</h1><p>Пользуйтесь специальными предложениями, получайте бонусы и экономьте на следующих покупках.</p></div>
    <section className="loyalty-intro" aria-labelledby="loyalty-how-title"><h2 id="loyalty-how-title">Как это работает</h2><ol className="loyalty-steps"><li><strong>Выберите товар</strong><span>Изучите каталог и добавьте нужные товары в корзину.</span></li><li><strong>Примените промокод</strong><span>Сообщите код при оформлении заявки или специалисту при подтверждении заказа.</span></li><li><strong>Получите выгоду</strong><span>Скидка учитывается при согласовании заказа, если соблюдены условия предложения.</span></li></ol></section>
    <div className="loyalty-grid">
      <article className="info-card"><Star aria-hidden="true"/><h2>Персональные предложения</h2><p>Подборки и специальные условия на гаджеты, аудиотехнику и аксессуары.</p></article>
      <article className="info-card"><ShieldCheck aria-hidden="true"/><h2>Поддержка покупателей</h2><p>Помощь с настройкой устройств, совместимостью аксессуаров и вопросами обслуживания.</p></article>
      <article className="info-card"><Headset aria-hidden="true"/><h2>Консультации</h2><p>Обратитесь к специалистам до покупки или после получения устройства.</p></article>
    </div>
    <section className="promo-section" aria-labelledby="promo-title"><div className="section-heading"><div><p className="section-eyebrow">Специальные предложения</p><h2 id="promo-title">Промокоды ElectroBuy</h2></div></div><p className="promo-disclaimer">Демонстрационные промокоды для проекта. Перед применением уточните актуальность и условия у менеджера.</p>
      <div className="promo-grid">
        <article className="promo-card"><span className="promo-value">−5%</span><h3>WELCOME5</h3><p>Скидка 5% на первый заказ от 3 000 ₽.</p><code>WELCOME5</code></article>
        <article className="promo-card"><span className="promo-value">−10%</span><h3>GADGET10</h3><p>Скидка 10% на аксессуары при покупке от 5 000 ₽.</p><code>GADGET10</code></article>
        <article className="promo-card"><span className="promo-value">−500 ₽</span><h3>THANKS500</h3><p>Скидка 500 ₽ на заказ от 7 000 ₽.</p><code>THANKS500</code></article>
      </div>
    </section>
    <section className="contact-note"><h2>Условия участия</h2><ul><li>Промокоды вводятся или сообщаются менеджеру до подтверждения заказа.</li><li>Один промокод применяется к одному заказу; суммирование скидок не предусмотрено.</li><li>Скидки не обмениваются на деньги и не распространяются на услуги, если не согласовано иное.</li><li>Условия и срок действия предложения необходимо подтвердить у специалиста.</li></ul><p>Чтобы узнать об актуальных предложениях, свяжитесь с нами.</p><a className="button primary" href="#/contacts">Связаться с нами</a></section>
  </div>
}

function About() {
  return <div className="wrap inner-page about-page">
    <Breadcrumb label="О нас" />
    <header className="about-hero">
      <div className="about-hero-copy">
        <p className="section-eyebrow">ElectroBuy · о компании</p>
        <h1>Технологии должны делать жизнь проще</h1>
        <p>ElectroBuy — пространство электроники и полезных аксессуаров. Мы помогаем разобраться в возможностях устройств и выбрать технику, которая подходит задачам, привычкам и бюджету.</p>
        <a className="button primary" href="#/catalog">Посмотреть каталог</a>
      </div>
      <img src={hero} alt="Подборка современной электроники и гаджетов в магазине ElectroBuy" />
    </header>

    <section className="about-section about-intro">
      <div><p className="section-eyebrow">Наша идея</p><h2>Не просто продать устройство — помочь сделать правильный выбор</h2></div>
      <div><p>Мир электроники постоянно меняется: появляются новые форматы наушников, умные часы, портативные колонки и аксессуары для дома. При этом выбрать подходящую модель бывает непросто — характеристики похожи, а важные различия не всегда очевидны.</p><p>Поэтому в основе ElectroBuy — понятная информация о товарах и внимательное отношение к вопросам покупателей. Мы стремимся объяснять преимущества устройств простым языком, помогать сравнивать варианты и учитывать то, как техника будет использоваться каждый день.</p></div>
    </section>

    <section className="about-section">
      <div className="about-section-heading"><p className="section-eyebrow">История идеи</p><h2>Как формировался ElectroBuy</h2><p>Путь компании мы описываем через задачи, которые хотим решать для покупателей.</p></div>
      <div className="about-timeline">
        <article><span>01</span><div><h3>Начать с потребностей</h3><p>Идея ElectroBuy выросла из простого наблюдения: покупателю важно не количество технических терминов, а понимание, чем устройство будет полезно именно ему. Так появился подход, в котором на первом месте — сценарии использования и ясные объяснения.</p></div></article>
        <article><span>02</span><div><h3>Собрать полезный ассортимент</h3><p>Следующий шаг — объединить в одном каталоге категории, которые сопровождают повседневную жизнь: аудиотехнику, носимые гаджеты, устройства для дома и необходимые аксессуары. Важно, чтобы товары было удобно изучать и сравнивать.</p></div></article>
        <article><span>03</span><div><h3>Поддерживать после покупки</h3><p>Выбором взаимодействие не заканчивается. Подключение, настройка, совместимость и уход за техникой могут вызывать вопросы. Поэтому консультации и помощь с использованием устройств стали важной частью концепции ElectroBuy.</p></div></article>
      </div>
    </section>

    <section className="about-image-grid" aria-label="Категории электроники ElectroBuy">
      <figure><img src={headphonesPhoto} alt="Наушники для музыки, общения и повседневного использования — ассортимент ElectroBuy"/><figcaption><h3>Звук и общение</h3><p>Наушники и аудиоустройства для дома, работы и дороги.</p></figcaption></figure>
      <figure><img src={homePhoto} alt="Электроника и устройства для комфортного использования дома"/><figcaption><h3>Технологии для дома</h3><p>Практичные устройства, которые помогают организовать повседневные дела.</p></figcaption></figure>
      <figure><img src={speakerPhoto} alt="Портативная акустика для музыки и отдыха"/><figcaption><h3>Музыка рядом</h3><p>Портативная акустика и аксессуары для любимого контента.</p></figcaption></figure>
    </section>

    <section className="about-section about-values">
      <div className="about-section-heading"><p className="section-eyebrow">Наши принципы</p><h2>На чём строится работа</h2></div>
      <div className="contact-info-grid" aria-label="Способы связи и поддержки">
        <article className="info-card"><ShoppingBag/><h3>Осознанный выбор</h3><p>Помогаем сопоставить характеристики с реальными задачами, чтобы выбирать нужные функции, а не только красивые цифры.</p></article>
        <article className="info-card"><Headset/><h3>Понятная консультация</h3><p>Готовы объяснить особенности устройств, помочь с подбором и подсказать, на что обратить внимание перед покупкой.</p></article>
        <article className="info-card"><ShieldCheck/><h3>Внимание к деталям</h3><p>Считаем важными корректные описания, информацию об условиях обслуживания и понятную коммуникацию.</p></article>
      </div>
    </section>
    <section className="about-cta"><div><p className="section-eyebrow">Будем на связи</p><h2>Поможем найти технику под ваши задачи</h2><p>Расскажите, что вы ищете, — вместе разберёмся с вариантами.</p></div><a className="button primary" href="#/contacts">Связаться с нами</a></section>
  </div>
}

function Account() {
  const [profile, setProfile] = useStoredState('shopproject:profile', { name: '', email: '', phone: '' }, (value) => ({
    name: typeof value?.name === 'string' ? value.name : '',
    email: typeof value?.email === 'string' ? value.email : '',
    phone: typeof value?.phone === 'string' ? value.phone : '',
  }))
  const [saved, setSaved] = useState(false)
  function update(field, value) { setProfile((current) => ({ ...current, [field]: value })); setSaved(false) }
  function submit(event) { event.preventDefault(); setSaved(true) }
  return <div className="wrap inner-page account-page">
    <Breadcrumb label="Личный кабинет" />
    <div className="page-heading"><h1>Личный кабинет</h1><p>Сохраните контактные данные — они будут подставляться при оформлении заявки на этом устройстве.</p></div>
    <div className="account-layout">
      <form className="contact-list account-form" aria-label="Форма данных личного кабинета" onSubmit={submit}>
        <h2>Мои данные</h2>
        <label>Имя<input value={profile.name} onChange={(event) => update('name', event.target.value)} autoComplete="name" minLength="2" maxLength="80" required /></label>
        <label>Электронная почта<input type="email" value={profile.email} onChange={(event) => update('email', event.target.value)} autoComplete="email" required /></label>
        <label>Телефон<input type="tel" value={profile.phone} onChange={(event) => update('phone', event.target.value)} autoComplete="tel" required /></label>
        <button className="button primary" type="submit">Сохранить данные</button>
        {saved && <p className="account-saved" role="status"><CheckCircle2 size={18} /> Данные сохранены в этом браузере.</p>}
      </form>
      <aside className="feedback-panel account-info"><UserRound size={34} aria-hidden="true" /><h2>Ваш профиль</h2><p>Данные профиля хранятся локально в этом браузере и не синхронизируются между устройствами.</p><a className="button primary" href="#/catalog">Перейти в каталог</a></aside>
    </div>
  </div>
}

function Footer({ openRequest }) {
  return <footer className="footer">
    <div className="wrap">
      <div className="footer-main">
        <div className="footer-brand"><Brand /><p>Гаджеты, аксессуары и настройка техники.</p><button className="button outline" onClick={() => openRequest({})}>Оставить заявку</button></div>
        <div className="footer-links">
          <nav aria-label="Навигация в подвале"><a href="#/">Главная</a><a href="#/catalog">Каталог</a><a href="#/services">Услуги</a><a href="#/about">О нас</a><a href="#/contacts">Контакты</a></nav>
        </div>
        <section className="footer-contacts" aria-label="Контакты магазина">
          <h2>Контакты</h2>
          <p><MapPin size={16} aria-hidden="true" />{pickupAddress}</p>
          <p><Phone size={16} aria-hidden="true" /><a href="tel:+74951234567">{contactPhone}</a></p>
          <p><Clock size={16} aria-hidden="true" />{workingHours}</p>
          <p><Mail size={16} aria-hidden="true" /><a href={'mailto:' + contactEmail}>{contactEmail}</a></p>
        </section>
      </div>
      <p className="copyright">© 2026 ElectroBuy. Все права защищены.</p>
    </div>
  </footer>
}

function Modal({ title, close, children, wide = false, drawer = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog.showModal()
    document.body.classList.add('modal-open')
    return () => {
      dialog.close()
      document.body.classList.remove('modal-open')
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  return <dialog ref={ref} className={drawer ? 'drawer' : wide ? 'modal modal-wide' : 'modal'} aria-labelledby="dialog-title"
    onCancel={(event) => { event.preventDefault(); close() }} onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div className="dialog-inner">
      <div className="dialog-header"><h2 id="dialog-title">{title}</h2><button className="icon-btn" autoFocus onClick={close} aria-label="Закрыть окно"><X size={23} /></button></div>
      {children}
    </div>
  </dialog>
}

function ProductReviews({ reviews }) {
  return <section className="reviews" aria-labelledby="reviews-title">
    <div className="reviews-heading"><h3 id="reviews-title">Отзывы покупателей</h3><span><Star size={16} fill="currentColor" aria-hidden="true" /> 5.0 · отзывы покупателей</span></div>
    <div className="review-grid">
      {reviews.map((review) => <article className="review-card" key={review.author + review.date}>
        <img className="review-image" src={review.image} alt={review.imageAlt} loading="lazy" />
        <div className="review-copy"><div className="review-author"><strong>{review.author}</strong><time>{review.date}</time></div>
          <p className="review-stars" aria-label="Оценка 5 из 5">★★★★★</p><p>{review.text}</p></div>
      </article>)}
    </div>
  </section>
}

function ProductDetails({ product, add, openRequest }) {
  return <div className="product-detail-content">
    <div className="detail-layout">
      <div className="detail-product-image"><img src={product.image} alt={product.name + '. ' + product.kind + '. Категория: ' + product.category + '. ' + product.description + ' Характеристики: ' + product.specs.map(([name, value]) => name + ': ' + value).join('; ') + '. Цена: ' + money(product.price)} /></div>
      <div><p className="product-kind">{product.kind}</p><p>{product.description}</p>
        <dl className="specs">{product.specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="prices detail-prices"><strong>{money(product.price)}</strong>{product.old && <del>{money(product.old)}</del>}</div>
        <div className="detail-actions"><button className="button primary" onClick={() => add(product.id)}><ShoppingBag size={18} aria-hidden="true" /> В корзину</button><button className="button outline" onClick={() => openRequest({ product })}>Оформить заявку</button></div>
      </div>
    </div>
    <ProductReviews reviews={product.reviews || []} />
  </div>
}

function Cart({ items, update, close, openRequest }) {
  if (!items.length) return <div className="empty"><ShoppingBag size={38} aria-hidden="true" /><h3>Корзина пуста</h3><p>Добавьте товары из каталога, чтобы оформить заявку.</p><a className="button primary" href="#/catalog" onClick={close}>Перейти в каталог</a></div>
  const total = items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)
  return <>
    <ul className="cart-list">{items.map(({ product, quantity }) => <li className="cart-item" key={product.id}>
      <img src={product.image} alt={product.name + '. ' + product.kind + '. ' + product.description + ' Цена: ' + money(product.price)} /><div className="cart-info"><h3>{product.name}</h3><p>{money(product.price * quantity)}</p>
        <div className="stepper"><button disabled={quantity <= 1} aria-label={'Уменьшить количество: ' + product.name} onClick={() => update(product.id, quantity - 1)}><Minus size={16} /></button><span aria-label="Количество">{quantity}</span><button disabled={quantity >= maxQuantity} aria-label={'Увеличить количество: ' + product.name} onClick={() => update(product.id, quantity + 1)}><Plus size={16} /></button></div>
      </div><button className="icon-btn" title="Удалить" aria-label={'Удалить из корзины: ' + product.name} onClick={() => update(product.id, 0)}><X size={18} /></button>
    </li>)}</ul>
    <div className="cart-total"><span>Итого</span><strong>{money(total)}</strong></div>
    <button className="button primary full" onClick={() => openRequest({ items })}>Оформить заявку</button>
  </>
}

function RequestForm({ request, close }) {
  const { product, items, plan, service } = request
  const [quantity, setQuantity] = useState('1')
  const [result, setResult] = useState(null)
  const [submission, setSubmission] = useState(null)
  const [saving, setSaving] = useState(false)
  const order = items?.map(({ product: item, quantity: count }) => item.name + ' × ' + count).join(', ') || product?.name || (plan ? 'Тариф «' + plan.name + '»' : service?.name || '')
  const total = items?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) ?? (product ? product.price * Number(quantity) : plan?.price ?? service?.price)

  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const topic = data.get('topic')
    const name = data.get('name').trim()
    const email = data.get('email').trim()
    const phone = data.get('phone').trim()
    const comment = data.get('comment').trim()
    const lines = items?.map(({ product: item, quantity: count }) => ({ id: item.id, name: item.name, quantity: count, price: item.price })) ||
      (product ? [{ id: product.id, name: product.name, quantity: Number(quantity), price: product.price }] :
        service ? [{ id: service.id, name: service.name, quantity: 1, price: service.price }] :
          plan ? [{ id: 'plan-' + plan.id, name: 'Тариф «' + plan.name + '»', quantity: 1, price: plan.price }] : [])
    const payload = { name, email, phone, topic, comment, items: lines, total: total || 0 }
    const text = [
      'ElectroBuy — заявка',
      'Дата: ' + new Date().toLocaleDateString('ru-RU'),
      'Тема: ' + topic,
      ...(order ? ['Позиции: ' + order + (product ? ' × ' + quantity : ''), 'Итого: ' + money(total)] : []),
      'Имя: ' + name,
      'Электронная почта: ' + email,
      'Телефон: ' + phone,
      'Комментарий: ' + (comment || '—'),
    ].join('\r\n')
    setResult(text)
    setSaving(true)
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) throw new Error('Go API недоступен')
      const saved = await response.json()
      setSubmission({ mode: 'server', id: saved.id })
    } catch {
      setSubmission({ mode: 'local' })
    } finally {
      setSaving(false)
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob(['\ufeff', result], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'ElectroBuy-заявка.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (result && submission) return <div className="empty success" aria-live="polite">
    <CheckCircle2 size={43} aria-hidden="true" /><h3>{submission.mode === 'server' ? 'Заявка принята' : 'Заявка сформирована'}</h3>
    {submission.mode === 'server' ? <p>Заявка сохранена на Go-сервере. Номер заявки: <strong>{submission.id}</strong>.</p> : <p>Go-сервер не подключён. Скачайте файл с данными заявки — он сохранится на вашем устройстве.</p>}
    <button className="button primary" onClick={download}><Download size={18} aria-hidden="true" /> Скачать копию заявки</button><button className="text-button" onClick={close}>Закрыть</button>
  </div>
  return <form className="request-form" onSubmit={submit}>
    {order && <div className="order-summary"><strong>{order}</strong><span>{money(total)}</span></div>}
    <p className="form-note">{saving ? 'Отправляем заявку…' : 'Заполните данные. Если сервер магазина не запущен, заявку можно будет скачать файлом.'}</p>
    <div className="form-grid">
      <label>Имя<input name="name" autoComplete="name" defaultValue={readStorage('shopproject:profile', {}).name || ''} required minLength="2" maxLength="80" pattern=".*\S.*" /></label>
      <label>Телефон<input name="phone" type="tel" autoComplete="tel" defaultValue={readStorage('shopproject:profile', {}).phone || ''} required pattern="(?=(?:\D*\d){10,15}\D*$)[+0-9\s\(\)\-]+" maxLength="30" title="Введите от 10 до 15 цифр. Допустимы пробелы, скобки и дефисы." /></label>
      <label>Электронная почта<input name="email" type="email" autoComplete="email" defaultValue={readStorage('shopproject:profile', {}).email || ''} required maxLength="120" /></label>
      <label>Тема заявки<select name="topic" defaultValue={plan || service ? 'Установка и поддержка' : product || items ? 'Заказ' : 'Консультация'}><option>Консультация</option><option>Заказ</option><option>Установка и поддержка</option></select></label>
      {product && <label>Количество<input name="quantity" type="number" min="1" max={maxQuantity} required value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>}
    </div>
    <label>Комментарий <span className="optional">необязательно</span><textarea name="comment" rows="3" maxLength="1000" /></label>
    <label className="checkbox"><input type="checkbox" required />Согласен включить указанные данные в заявку.</label>
    <button type="submit" className="button primary full" disabled={saving}>{saving ? 'Отправка…' : 'Отправить заявку'}</button>
  </form>
}

function App() {
  const [location, setLocation] = useState(route)
  const [favorites, setFavorites] = useStoredState('shopproject:favorites', [], (value) => Array.isArray(value) ? [...new Set(value.filter((id) => Object.hasOwn(productById, id)))] : [])
  const [cart, setCart] = useStoredState('shopproject:cart', {}, (value) => Object.fromEntries(Object.entries(value ?? {}).filter(([id, quantity]) => Object.hasOwn(productById, id) && Number.isInteger(quantity) && quantity > 0 && quantity <= maxQuantity)))
  const [theme, setTheme] = useStoredState('shopproject:theme', 'light', (value) => value === 'dark' ? 'dark' : 'light')
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState(null)
  const [pathname, search] = location.split('?')
  const params = new URLSearchParams(search)
  const page = Object.hasOwn(pageTitles, pathname) ? pathname : '/'
  const section = params.get('section')
  const items = Object.entries(cart).map(([id, quantity]) => ({ product: productById[id], quantity }))
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0)

  useEffect(() => {
    function navigate() {
      setLocation(route())
      setModal(null)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) metaTheme.content = theme === 'dark' ? '#111018' : '#f8f7fa'
  }, [theme])
  useEffect(() => {
    const target = section ? document.getElementById(section) : null
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'auto' })
    const title = pageTitles[page] || 'Главная'
    document.title = page === '/catalog' && params.has('favorites') ? 'Избранное — ElectroBuy' : title + ' — ElectroBuy'
  }, [location])
  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(null), 2600)
    return () => clearTimeout(timeout)
  }, [notice])

  function toggleFavorite(id) {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }
  function add(id) {
    setCart((current) => ({ ...current, [id]: Math.min(maxQuantity, (current[id] ?? 0) + 1) }))
    setNotice({ text: (cart[id] ?? 0) >= maxQuantity ? 'В корзине уже 99 единиц этого товара' : 'Товар добавлен в корзину' })
  }
  function update(id, next) {
    setCart((current) => {
      const changed = { ...current }
      if (next === 0) delete changed[id]
      else changed[id] = next
      return changed
    })
  }
  const openRequest = (request) => setModal({ type: 'request', request })
  const close = () => setModal(null)
  const cardProps = { favorites, toggleFavorite, add, showProduct: (product) => setModal({ type: 'product', product }) }

  return <>
    <a href="#main-content" className="skip-link" onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus() }}>К основному содержанию</a>
    <Header key={location} page={page} favorites={favorites.length} quantity={quantity} openCart={() => setModal({ type: 'cart' })} theme={theme} toggleTheme={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} />
    <main id="main-content" tabIndex={-1}>
      {page === '/catalog' ? <Catalog key={location} params={params} cardProps={cardProps} /> :
        page === '/account' ? <Account /> :
        page === '/services' ? <Services openRequest={openRequest} /> :
        page === '/contacts' ? <Contacts openRequest={openRequest} /> :
        page === '/loyalty' ? <Loyalty /> :
        page === '/about' ? <About /> :
          <Home cardProps={cardProps} openRequest={openRequest} />}
    </main>
    <Footer openRequest={openRequest} />
    {modal?.type === 'product' && <Modal key="product" title={modal.product.name} close={close} wide><ProductDetails product={modal.product} add={add} openRequest={openRequest} />{notice && <p className="dialog-notice" role="status">{notice.text}</p>}</Modal>}
    {modal?.type === 'cart' && <Modal key="cart" title="Корзина" close={close} drawer><Cart items={items} update={update} close={close} openRequest={openRequest} /></Modal>}
    {modal?.type === 'request' && <Modal key="request" title="Оставить заявку" close={close}><RequestForm request={modal.request} close={close} /></Modal>}
    <div role="status" aria-live="polite" className={!modal && notice ? 'toast visible' : 'toast'}>{!modal && notice && <><CheckCircle2 size={20} aria-hidden="true" />{notice.text}</>}</div>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
