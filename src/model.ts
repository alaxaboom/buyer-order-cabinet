import rawOrder from './data/order.json'

export type Item = {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: 'matched' | 'pending'
}

export type Order = {
  number: string
  paymentStatus: 'unpaid'
  processedCount: number
  totalCount: number
  currency: 'RUB'
  totalKopecks: number
  payer: {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    isFictional: boolean
  }
  invoice: {
    number: string
    filename: string
    url: string
    isTraining: boolean
  }
  items: Item[]
}

export const order = rawOrder as Order

export type ViewStage = 'received' | 'matching' | 'offer'

export const stageDetails: Record<
  ViewStage,
  { label: string; title: string; description: string; next: string; action: string }
> = {
  received: {
    label: 'Заявка получена',
    title: 'Заявка принята в работу',
    description: 'Список товаров получен. Специалист проверит позиции и начнёт подбор предложений поставщиков.',
    next: 'Далее — подбор товаров и расчёт стоимости.',
    action: 'Пока ничего делать не нужно',
  },
  matching: {
    label: 'Первичный подбор',
    title: 'Подбираем товары поставщиков',
    description: 'Для 8 из 10 позиций уже найдены товары поставщиков. Две позиции ещё проверяются.',
    next: 'Далее — предложение и счёт по оценённым позициям.',
    action: 'Пока ничего делать не нужно',
  },
  offer: {
    label: 'Частичное предложение',
    title: 'Предложение по 9 позициям готово',
    description: 'Можно изучить подобранные товары и учебный счёт. Последняя позиция остаётся в подборе и не входит в сумму.',
    next: 'Далее — дополнение предложения после подбора последней позиции.',
    action: 'Изучите предложение и учебный счёт',
  },
}

export const stages: ViewStage[] = ['received', 'matching', 'offer']

export function formatRubles(kopecks: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: kopecks % 100 === 0 ? 0 : 2,
  }).format(kopecks / 100)
}

export function countMatched(items: Item[]): number {
  return items.filter((item) => item.status === 'matched').length
}

export function sumMatched(items: Item[]): number {
  return items.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0)
}
