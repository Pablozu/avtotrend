# UX-план каталога: Telegram Mini App Commerce

**Статус:** предложение (без реализации)  
**Цель:** shallow navigation, search-first, mobile-first, совместимость с текущим API

---

## 1. Принципы дизайна

1. **Не более 3 уровней** интерактивной навигации до списка товаров
2. **Поиск — главный вход** (артикул, название, модель)
3. **EPC отделить** от «магазинных» категорий (аксессуары, одежда, уход)
4. **Контекст в подписях** — «Body & Protection · ATV», не просто «Body & Protection»
5. **Совместимость** — выбор модели/года как фильтр, не как дерево категорий
6. **Touch-first** — крупные зоны, chips, bottom sheet для фильтров
7. **Сохранить бренд** в контексте сессии после выбора на Level 1

---

## 2. Целевая навигация (3 уровня)

```
LEVEL 1 — Бренд
├── CAN-AM
├── SEA-DOO
└── SKI-DOO

LEVEL 2 — Режим каталога (главные секции, не API-листья)
├── 🔍 Поиск и артикул          ← search-first (дефолт-акцент)
├── 🚗 Модели                   ← /models API
├── 🛠 Аксессуары               ← retail-ветки Accessories (+ vehicle type)
├── ⚙️ Запчасти (EPC)           ← Electronic Parts Catalog (отдельный UX)
├── 👕 Одежда и экипировка      ← Clothing & Gear, Helmets…
└── 🔧 Обслуживание             ← Parts & Maintenance (где есть)

LEVEL 3 — Список товаров + фильтры (один экран)
├── Sticky search / SKU field
├── Chips: тип техники, линейка, модель, наличие, цена
├── Сортировка
└── Product grid (существующий ProductGrid)
```

**Маршруты (предложение, совместимо с текущими):**

| Экран | URL (пример) | Примечание |
|-------|--------------|------------|
| Бренды | `/` | без изменений |
| Хаб бренда | `/brand?brand=canam` | **новый** или расширить `/subcategories` |
| Модели | `/models?brand=canam` | **новый** |
| Каталог с фильтрами | `/catalog?brand=&mode=accessories&…` | расширить query |
| EPC | `/catalog?brand=&mode=epc&…` | упрощённый вход в EPC |
| Поиск | `/search?brand=` | усилить SKU-first |
| Товар | `/product/[id]` | без изменений |

Старые `/subcategories?category=` можно оставить как fallback / deep link.

---

## 3. Упрощение категорий (стратегия)

### 3.1 Виртуальные «Main Sections» (не из API 1:1)

Маппинг `category_path` → секция Level 2:

| Секция UI | Правило маппинга (path contains) |
|-----------|----------------------------------|
| `accessories` | `\|Accessories\|` и НЕ EPC |
| `epc` | `Electronic Parts Catalog` |
| `clothing` | `Clothing & Gear`, `Helmets` |
| `parts` | `Parts & Maintenance` |
| `models` | отдельный API `/models` |

### 3.2 Схлопывание глубины API

Вместо рекурсии по `children`:

- **Уровень A:** Main section (2)
- **Уровень B:** «Группы» — только узлы depth 3–4 с `productCount >= N` (например ≥ 15)
- **Уровень C:** Product list с `category_path` = выбранный узел **или** объединённый префикс

Мелкие листья (< 5 SKU) **объединять** в родительский список с фильтром-подзаголовком.

### 3.3 CAN-AM: разделение Off-Road / On-Road

На Level 2 после выбора бренда CAN-AM:

```
[ Off-Road ]  [ On-Road ]
```

Далее — общие секции (Модели / Аксессуары / EPC / …) с префиксом корня в `category_path`.

### 3.4 Дубли имён

В UI всегда показывать **breadcrumb-короткий путь**:

`SXS · Body & Protection · Skid Plates`  
`PWC · Covers`  
`Men · Casual · Tees`

---

## 4. Стратегия фильтрации

### Фаза 1 (только существующий API)

| Фильтр | Реализация |
|--------|------------|
| Текст / SKU | `search=` |
| Категория | `category_path=` (prefix) |
| Бренд | endpoint + query `brand` |
| Наличие | клиентский фильтр по `stock_quantity` из ответа |

### Фаза 2 (клиентская агрегация)

- После загрузки страницы (или prefetch meta): chips по `vehicle_type`, сегментам path level 3
- Кэш в React Query по `(brand, mode, filters)`

### Фаза 3 (если backend добавит)

- `model_id`, `year`, `fitson` filter server-side
- Facets: counts по подкатегориям

### UI фильтров (Telegram)

- **Горизонтальные chips** под заголовком (скролл одним пальцем)
- **Bottom sheet** «Все фильтры» для редких опций
- Счётчик активных фильтров на кнопке
- Сброс одним тапом

---

## 5. Search UX (search-first)

### 5.1 Главный экран бренда

- Поле поиска **сверху**, не в отдельной вкладке только
- Placeholder: `Артикул 0123-149 или название`
- Debounce 200–300 ms (уже есть в SearchBox)
- Подсказки → `/product/[id]` (уже есть)

### 5.2 Расширения

| Функция | Описание |
|---------|----------|
| SKU mode | автоопределение формата `dddd-ddd` |
| История | localStorage последних 5 запросов |
| Пустой результат | подсказки: «Попробуйте артикул» + chips популярных секций |
| Scan (будущее) | Telegram QR / камера → в search |

### 5.3 Глобальный поиск (опционально)

Отдельный toggle «Искать во всех брендах» — 3 параллельных запроса, merge, badge бренда на карточке.

---

## 6. Model compatibility UX

### Данные API

- Список моделей: `/models`, `/seadoo/models`, `/skidoo/models`
- Совместимость в карточке: `fitson: ["2026|MXZ|200|200", …]`

### Предлагаемый flow

```
1. Пользователь выбирает «Мою технику» (сохранить в localStorage / TG cloud later)
   → Brand + Model + Year (+ trim если есть)

2. В каталоге и поиске — chip «Для: MXZ 200 2026»

3. Фильтрация:
   - Фаза 1: после загрузки списка — filter items where fitson matches (если поле есть в list API; иначе только на детальной)
   - Фаза 2: запрос search + client filter по prefetch fit index
```

### Экран «Модели»

- Сетка карточек (фото, год, цена от)
- Tap → **не** глубокое дерево, а:
  - «Аксессуары для этой модели»
  - «Запчасти EPC» (поиск с prefilled model name)
  - «Все комплектующие» → catalog с model filter

---

## 7. EPC (Electronic Parts Catalog) — отдельный UX

**Проблема:** 88–94% SKU, глубина 5–7.

**Решение:**

1. Отдельная плитка «Запчасти по каталогу EPC»
2. Внутри — **не дерево**, а:
   - поиск по SKU/названию (обязательный)
   - опционально: 5–10 **топ-узлов** level 3–4 по `productCount`
   - «Уточнить категорию» → один уровень picker + сразу список
3. Disclaimer: «Профессиональный каталог запчастей»

---

## 8. Mobile / Telegram best practices

| Практика | Применение |
|----------|------------|
| Thumb zone | CTA «В корзину», поиск — в нижней половине или sticky bottom |
| `MainButton` / `BackButton` TG | Синхронизировать с `history.back()` |
| Haptic | уже есть — на add to cart, успешный поиск |
| `expand()` | уже в Providers |
| Safe area | уже в BottomNav |
| Skeleton | вместо пустого «Загрузка…» для grid |
| Один primary action на экран | «Искать» или «Выбрать модель» |
| Limit list height | виртуализация при > 50 items (фаза 2) |
| Кэш | React Query staleTime для дерева — 5–10 мин |

---

## 9. Wireflow (целевой happy path)

```
Открыл Mini App
  → Выбрал CAN-AM
  → Экран хаба: [Поиск________] [SKU]
  → Ввёл "0123-149"
  → Карточка товара → В корзину
```

```
Открыл → SEA-DOO
  → «Мои модели» → GTI 2026
  → «Аксессуары для GTI»
  → Список с chip фильтрами → Товар
```

```
Открыл → SKI-DOO
  → «Одежда» → Men → Casual (один picker, не 4 экрана)
  → Список 302 товаров с фильтром размера (если появится в API)
```

---

## 10. Что НЕ делать

- ❌ Рендерить все 263 узла CAN-AM как список ссылок
- ❌ Смешивать EPC и Accessories в одном рекурсивном `/subcategories`
- ❌ Требовать 5+ тапов до первого товара
- ❌ Менять прокси или ломать `/product/[id]`
- ❌ Убирать TanStack Query

---

## 11. Приоритеты внедрения (продуктовые)

| P0 | Brand hub + search prominent + отключить глубокую рекурсию по умолчанию |
| P1 | Main sections mapper + catalog с chips |
| P2 | Models screen + saved vehicle |
| P3 | EPC simplified mode |
| P4 | Compatibility filter + fit index |
| P5 | Virtualized lists, global search |

---

## 12. Связанные документы

- Факты и цифры: `catalog-analysis.md`
- Пошаговая миграция кода: `catalog-refactor-plan.md`
