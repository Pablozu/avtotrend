# Анализ структуры каталога API (AvtoTrend)

**Дата:** 2026-05-25  
**Источник:** `https://par.avtotrendrus.ru/api` (через прокси `/api/catalog/*`)  
**Бренды:** CAN-AM (`canam`), SEA-DOO (`seadoo`), SKI-DOO (`skidoo`)

---

## 1. Обзор данных

| Бренд | Всего SKU (аксессуары) | Узлов в дереве `counts` | Макс. глубина | Листьев | Промежуточных узлов | Моделей |
|-------|------------------------|-------------------------|---------------|---------|---------------------|---------|
| CAN-AM | 29 185 | 263 | **7** | 192 | 71 | 21 |
| SEA-DOO | 8 579 | 155 | **6** | 111 | 44 | 21 |
| SKI-DOO | 20 281 | 148 | **6** | 106 | 42 | 12 |

**Вывод:** дерево категорий глубокое и широкое; большинство SKU сосредоточено в ветке **Electronic Parts Catalog (EPC)** — это каталог запчастей по схемам, а не «магазинные» категории для мобильного UX.

---

## 2. Формат дерева категорий

Эндпоинт: `GET /accessories/categories/tree?brand={canam|seadoo|skidoo}`

Ответ:
```json
{
  "brand": "canam",
  "total_items": 29185,
  "counts": {
    "Can-AM Off-Road Products|Accessories|ATV Accessories|Body & Protection|Skid Plates": 36,
    ...
  }
}
```

- Ключ — полный путь через `|`
- Значение — количество товаров в узле (включая поддерево)
- Дерево **не приходит готовым** — фронтенд строит иерархию из плоского `counts` (`buildCategoryTree`)

### Распределение по глубине (CAN-AM)

| Уровень | Кол-во узлов |
|---------|--------------|
| 1 | 2 |
| 2 | 8 |
| 3 | 7 |
| 4 | 41 |
| 5 | 132 |
| 6 | 72 |
| 7 | 1 |

SEA-DOO / SKI-DOO: пик узлов на уровнях 4–5 (53–77 узлов), максимум 6–7 кликов до товара.

### Среднее ветвление (детей на узел)

| Бренд | Среднее | Максимум |
|-------|---------|----------|
| CAN-AM | 3.68 | 19 |
| SEA-DOO | 3.50 | 16 |
| SKI-DOO | 3.50 | 14 |

---

## 3. Верхний уровень (Level 1)

### CAN-AM — два корня (Off-Road / On-Road)

| Корень | SKU (всего в корне) |
|--------|---------------------|
| Can-AM Off-Road Products | 23 949 |
| Can-AM On-Road Products | 8 330 |

**Level 2 под Off-Road:**

| Секция | SKU |
|--------|-----|
| Electronic Parts Catalog | 22 512 (~94% корня) |
| Accessories | 1 363 |
| Parts & Maintenance | 74 |

**Level 2 под On-Road:**

| Секция | SKU |
|--------|-----|
| Electronic Parts Catalog | 8 048 (~97% корня) |
| Accessories | 279 |
| Clothing & Gear | 1 |
| Helmets | 1 |
| Lifestyle & Gifts | 1 |

### SEA-DOO — один корень

| Корень | SKU |
|--------|-----|
| Seadoo Products | 8 579 |

**Level 2:**

| Секция | SKU |
|--------|-----|
| Electronic Parts Catalog | 7 971 (~93%) |
| Accessories | 276 |
| Parts & Maintenance | 180 |
| Clothing & Gear | 134 |
| Water fun | 18 |

### SKI-DOO — один корень

| Корень | SKU |
|--------|-----|
| Ski-Doo Products | 20 281 |

**Level 2:**

| Секция | SKU |
|--------|-----|
| Electronic Parts Catalog | 17 939 (~88%) |
| Clothing & Gear | 1 088 |
| Accessories | 648 |
| Helmets, Visors & Accessories | 606 |

---

## 4. Типичные ветки (примеры глубины)

### CAN-AM — Accessories (покупаемые «витринные» категории)

```
Can-AM Off-Road Products
└── Accessories (1363)
    ├── ATV Accessories (359)
    │   ├── Body & Protection (87)
    │   │   └── Skid Plates (36)
    │   │       └── Aluminum Skid Plates (18)  ← 6-й уровень
    └── SXS Accessories (969)
        └── … (зеркальная структура ATV)
```

### CAN-AM — худший путь (7 уровней)

```
Can-AM On-Road Products → Accessories → 3 Wheels Accessories → Spyder Accessories
→ Panels & Hoods → Custom Accessories & Decals → Custom Trims
```

### SKI-DOO — одежда (глубокая «витрина»)

```
Ski-Doo Products → Clothing & Gear → Men Apparel → Casual & Sportswear → Tees & Polos
```

### SEA-DOO — дубли PWC vs Pontoon

```
…|Personal Watercraft Accessories|Covers  (21 SKU)
…|Pontoon Accessories|Covers           (отдельная ветка)
```

---

## 5. Модели (отдельная сущность API)

| Бренд | Endpoint | Кол-во |
|-------|----------|--------|
| CAN-AM | `/models` | 21 |
| SEA-DOO | `/seadoo/models` | 21 |
| SKI-DOO | `/skidoo/models` | 12 |

Поля: `id`, `name`, `slug`, `category`, `vehicle_type`, `year`, `start_price`, `image_local`, `trims_count`, описание.

**Связь с аксессуарами:** в деталях запчасти (`/accessories/:id`) есть массив `fitson`, например:
- `2026|MXZ|200|200`
- `2025|MXZ|120|120`

Это основа для **совместимости по модели/году**, но в списке аксессуаров фильтр по модели в query пока не используется фронтом.

---

## 6. Аксессуары / товары (листинг)

| Бренд | Endpoint | Всего | Страниц (per_page=20) |
|-------|----------|-------|------------------------|
| CAN-AM | `/accessories` | 29 185 | ~1 459 |
| SEA-DOO | `/seadoo/accessories` | 8 579 | ~429 |
| SKI-DOO | `/skidoo/accessories` | 20 281 | ~1 014 |

Параметры: `page`, `per_page`, `search`, `category_path`.

Типичные поля товара: `id`, `product_id` (SKU), `title`, `price`, `final_price`, `category_path`, `stock_quantity`, `image_local`.

---

## 7. Дублирующиеся и зеркальные структуры

### 7.1 Одинаковые **имена** в разных ветках (не один узел!)

| Имя узла | Проблема |
|----------|----------|
| Accessories | 2 корня CAN-AM (Off-Road / On-Road) |
| Body & Protection, Skid Plates, LinQ… | Повтор ATV vs SXS |
| Covers, Anchors, Audio & Electronic | PWC vs Pontoon (SEA-DOO) |
| Casual & Sportswear, Boots, Fleece… | Men vs Women (SKI-DOO / SEA-DOO) |

**≥25–30 имён** встречаются в нескольких путях — пользователь видит одинаковые подписи, но разный `category_path`.

### 7.2 Два параллельных «мира» каталога

1. **Electronic Parts Catalog (EPC)** — десятки тысяч SKU, глубокое дерево схем/узлов
2. **Retail-ветки** — Accessories, Clothing, Parts & Maintenance (мелкие и средние ветки)

Смешивание в одном дереве навигации заставляет 80–95% пользователей проходить через EPC.

### 7.3 Мелкие листья

CAN-AM: **107 из 192** листьев содержат **< 5 SKU** — много кликов ради 1–4 товаров.

---

## 8. Проблемы для Telegram Mini App UX

| # | Проблема | Влияние |
|---|----------|---------|
| 1 | Глубина до 7 уровней | Усталость, потеря контекста, нет «Назад» по смыслу |
| 2 | EPC доминирует в дереве | Пользователь ищет «коврик», попадает в схему запчастей |
| 3 | Рекурсивный `/subcategories` | Каждый уровень = новый экран списка |
| 4 | Дубли имён без контекста | «Body & Protection» — для ATV или SXS? |
| 5 | `category_path` в URL неявен | Внутренние `id` из hash дерева не совпадают с API path при ребилде |
| 6 | Нет модели в навигации | `fitson` есть, но не в UX |
| 7 | Поиск только внутри бренда | Нет глобального SKU / cross-brand |
| 8 | 29k+ товаров без фильтров | Только текстовый поиск + узкий path |
| 9 | Пагинация 20/стр | Длинные списки без facet-фильтров |
| 10 | Одежда: пол → тип → подтип | 5+ экранов для футболки |

---

## 9. Текущее поведение приложения (baseline)

```
/ → выбор бренда
/subcategories?brand=&category= → рекурсивные подкатегории (CategoryCard → subcategories или catalog)
/catalog?brand=&category=&subcategory= → ProductGrid (category_path)
/search → поиск + ProductGrid
/product/[id] → карточка товара
```

Прокси `/api/catalog/*` и TanStack Query **работают** — менять контракт API не требуется для улучшения UX.

---

## 10. Ключевые метрики для решений

| Метрика | Значение |
|---------|----------|
| Доля EPC в SKU (CAN-AM Off-Road) | ~94% |
| Макс. глубина дерева | 7 |
| Средних экранов до листа (Accessories ATV Skid Plates) | 5–6 |
| Уникальных main sections (level 2, все бренды) | Accessories, EPC, Parts, Clothing, Helmets, Water fun… |
| Готовность API к search | `search`, `category_path` |
| Готовность к compatibility | `fitson` в деталях товара |

---

## 11. Рекомендация (кратко)

**Не отображать сырое API-дерево как основную навигацию.**  
Разделить потоки: **Модели** | **Аксессуары** | **Запчасти (EPC)** | **Одежда/экипировка**, с поиском и фильтрами вместо глубокой рекурсии.

Детали — в `catalog-ux-plan.md` и `catalog-refactor-plan.md`.
