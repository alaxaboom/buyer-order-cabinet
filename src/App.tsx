import { useState } from 'react'
import { countMatched, formatRubles, order, stageDetails, stages, sumMatched, type Item, type ViewStage } from './model'

function Icon({ name, size = 20 }: { name: 'arrow' | 'download' | 'check' | 'clock' | 'file'; size?: number }) {
  const paths = {
    arrow: <path d="M4 10h12m-5-5 5 5-5 5" />,
    download: <><path d="M10 3v10m-4-4 4 4 4-4" /><path d="M3 15v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" /></>,
    check: <path d="m4 10 4 4 8-8" />,
    clock: <><circle cx="10" cy="10" r="7" /><path d="M10 6v4l3 2" /></>,
    file: <><path d="M5 2h7l4 4v12H5z" /><path d="M12 2v4h4M8 10h5M8 13h5" /></>,
  }

  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function Progress({ stage }: { stage: ViewStage }) {
  const currentIndex = stages.indexOf(stage)

  return (
    <div className="progress" aria-label="Этапы обработки заявки">
      {stages.map((step, index) => (
        <div key={step} aria-current={index === currentIndex ? 'step' : undefined} className={`progress-step ${index < currentIndex ? 'is-done' : ''} ${index === currentIndex ? 'is-current' : ''}`}>
          <span className="progress-marker">{index < currentIndex ? <Icon name="check" size={15} /> : String(index + 1).padStart(2, '0')}</span>
          <span className="progress-text">{stageDetails[step].label}</span>
        </div>
      ))}
    </div>
  )
}

function Position({ item, stage, isMatched }: { item: Item; stage: ViewStage; isMatched: boolean }) {
  const isReceived = stage === 'received'

  return (
    <article className={`position ${isMatched ? '' : 'position-pending'}`}>
      <div className="position-number">{String(item.id).padStart(2, '0')}</div>
      <div className="position-product">
        <div className="position-request-label">В вашей заявке</div>
        <h3>{item.clientName}</h3>
        <div className="position-suggestion">
          <span className="suggestion-arrow"><Icon name="arrow" size={16} /></span>
          {isMatched ? (
            <div>
              <span className="position-request-label">Подобранный товар</span>
              <p>{item.supplierName}</p>
              <span className="sku">Артикул {item.supplierSku}</span>
            </div>
          ) : (
            <div>
              <span className="position-request-label">Подобранный товар</span>
              <p className="pending-copy">{isReceived ? 'Подбор ещё не начат' : 'Пока ищем подходящий вариант'}</p>
            </div>
          )}
        </div>
      </div>
      <div className="position-quantity">
        <span className="cell-label">Количество</span>
        <strong>{item.quantity} {item.unit}</strong>
      </div>
      <div className="position-price">
        <span className="cell-label">Цена за ед.</span>
        <strong>{isMatched && item.unitPriceKopecks !== null ? formatRubles(item.unitPriceKopecks) : '—'}</strong>
      </div>
      <div className="position-total">
        <span className="cell-label">Сумма</span>
        <strong>{isMatched && item.lineTotalKopecks !== null ? formatRubles(item.lineTotalKopecks) : 'Не рассчитана'}</strong>
        <span className={`shipping ${isMatched ? '' : 'shipping-pending'}`}>
          {isMatched && item.shippingEta ? `Отгрузка: ${item.shippingEta}` : 'Срок отгрузки уточняется'}
        </span>
      </div>
    </article>
  )
}

function App() {
  const [stage, setStage] = useState<ViewStage>('offer')
  const details = stageDetails[stage]
  const isReceived = stage === 'received'
  const stageMatchedLimit = stage === 'received' ? 0 : stage === 'matching' ? 8 : countMatched(order.items)
  const visibleMatched = order.items.filter((item) => item.status === 'matched').slice(0, stageMatchedLimit)
  const visibleMatchedIds = new Set(visibleMatched.map((item) => item.id))
  const matchedCount = visibleMatched.length
  const currentSum = sumMatched(visibleMatched)
  const invoiceHref = `${import.meta.env.BASE_URL}${order.invoice.url.replace(/^\//, '')}`
  const paymentLabel = order.paymentStatus === 'unpaid' ? 'не оплачено' : 'статус уточняется'

  return (
    <div className="app-shell">
      <header className="site-header wrap">
        <div className="brand" aria-label="Кабинет покупателя"><span className="brand-symbol" aria-hidden="true">К</span><span>КАБИНЕТ<span className="brand-secondary"> / ПОКУПАТЕЛЬ</span></span></div>
        <span className="header-context">Торговая компания · учебный прототип</span>
      </header>

      <main className="wrap">
        <div className="page-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> ВАША ЗАЯВКА</div>
            <h1>Заявка <span>№{order.number}</span></h1>
            <p>Подбор товаров и подготовка предложения</p>
          </div>
          <div className="payment-chip"><span className="payment-dot" /> Оплата: {paymentLabel}</div>
        </div>

        <section className="demo-panel" aria-label="Демонстрация состояний заявки">
          <div className="demo-description"><span className="demo-icon">◈</span><div><strong>Демо состояний</strong><span>Текущий этап — частичное предложение. Остальные показывают предыдущие шаги.</span></div></div>
          <div className="stage-switcher" role="group" aria-label="Состояние заявки">
            {stages.map((step) => <button key={step} type="button" className={stage === step ? 'active' : ''} onClick={() => setStage(step)} aria-pressed={stage === step}>{stageDetails[step].label}</button>)}
          </div>
        </section>

        <section className="overview-grid" aria-label="Состояние заявки и сумма">
          <div className="status-card">
            <div className="card-kicker">СЕЙЧАС ПРОИСХОДИТ</div>
            <div className="status-heading"><span className="status-icon"><Icon name={stage === 'offer' ? 'check' : 'clock'} size={22} /></span><h2>{details.title}</h2></div>
            <p className="status-description">{details.description}</p>
            <Progress stage={stage} />
            <div className="status-foot"><div><span>СЛЕДУЮЩИЙ ШАГ</span><p>{details.next}</p></div><div><span>ОТ ВАС</span><p>{details.action}</p></div></div>
          </div>

          <aside className="summary-card" aria-label="Сводка заявки">
            <div className="card-kicker">ПРЕДВАРИТЕЛЬНЫЙ ИТОГ</div>
            <div className="summary-amount">{isReceived ? '—' : formatRubles(currentSum)}</div>
            <p className="summary-caption">{isReceived ? 'Стоимость появится после подбора товаров.' : `По ${matchedCount} из ${order.totalCount} позиций с известной ценой.`}</p>
            <div className="summary-meter" role="img" aria-label={`Подобрано ${matchedCount} из ${order.totalCount} позиций`}><span style={{ width: `${(matchedCount / order.totalCount) * 100}%` }} /></div>
            <div className="summary-count"><strong>{matchedCount} / {order.totalCount}</strong><span>позиций подобрано</span></div>
            <div className="summary-note">{stage === 'offer' ? 'Одна позиция ещё в подборе. Итог может измениться после её оценки.' : 'Стоимость пока неполная. Счёт появится вместе с предложением.'}</div>
            {stage !== 'offer' ? <span className="invoice-disabled"><Icon name="file" size={18} /> Счёт пока не подготовлен</span> : <a className="download-button" href={invoiceHref} download={order.invoice.filename}><Icon name="download" size={19} /> Скачать учебный счёт <span>PDF</span></a>}
            {stage === 'offer' && <div className="invoice-caption">Документ учебный, не предназначен для оплаты</div>}
          </aside>
        </section>

        <section className="positions-section" aria-labelledby="positions-heading">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> СОСТАВ ЗАЯВКИ</div><h2 id="positions-heading">Товарные позиции</h2><p>Для каждой позиции показаны ваш запрос и подобранный товар поставщика.</p></div><div className="section-count">{order.totalCount} позиций <span>·</span> {matchedCount} подобрано</div></div>
          <div className="positions-list">
            {order.items.map((item) => <Position key={item.id} item={item} stage={stage} isMatched={visibleMatchedIds.has(item.id)} />)}
          </div>
          <div className="positions-footer"><div><span className="footer-pending-mark">!</span><span>{isReceived ? 'Подбор товаров ещё не начался.' : stage === 'matching' ? 'Позиции 9 и 10 ещё в подборе и не включены в предварительную сумму.' : 'Позиция 10 ожидает подбора и не включена в итог и учебный счёт.'}</span></div><strong>{isReceived ? 'Итог пока не рассчитан' : `Итого по ${matchedCount} позициям: ${formatRubles(currentSum)}`}</strong></div>
        </section>

        <section className="payer-card" aria-labelledby="payer-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ДАННЫЕ ПОКУПАТЕЛЯ</div><h2 id="payer-heading">Плательщик</h2><p>Реквизиты из вашей заявки</p></div><dl><div><dt>Организация</dt><dd>{order.payer.name}</dd></div><div><dt>ИНН / КПП</dt><dd>{order.payer.inn} / {order.payer.kpp}</dd></div><div><dt>Адрес</dt><dd>{order.payer.address}</dd></div><div><dt>Эл. почта</dt><dd>{order.payer.email}</dd></div></dl></section>
      </main>

      <footer className="site-footer wrap"><span>Кабинет покупателя · Демо заявки №{order.number}</span><span>Все данные и документы учебные</span></footer>
    </div>
  )
}

export default App
