# План безопасного рефакторинга каталога

**Статус:** план миграции (код не меняется автоматически)  
**Ограничения:** сохранить routing, proxy, TanStack Query, product pages, UI-стиль

---

## 1. Что остаётся без изменений

| Слой | Компоненты | Причина |
|------|------------|---------|
| Proxy | `app/api/catalog/[[...path]]/route.ts`, `lib/server/catalog-proxy.ts` | CORS решён |
| API client | `lib/api/client.ts`, `catalogFetch` → `/api/catalog` | Контракт стабилен |
| Services | `accessories.ts`, `categories.ts`, `models.ts`, `search.ts`, `brands.ts` | Уже нормализуют данные |
| Normalizers | `normalizers/*` | Можно **расширять**, не ломать |
| Hooks | `useProducts`, `useProduct`, `useCategoryTree`, `useSearch`, `useModels`, … | Меняется только способ вызова |
| Query | `lib/query/*`, `QueryProvider` | — |
| Pages | `/product/[id]`, `/cart`, `/checkout`, `/profile` | Вне scope |
| Stores | `cartStore`, `telegram` | — |
| Design system | `glass-card`, `btn-primary`, `BottomNav` | Визуальный язык тот же |

---

## 2. Что меняется (инкрементально)

| Область | Изменение | Риск |
|---------|-----------|------|
| Навигация | Brand Hub вместо рекурсивных subcategories по умолчанию | Низкий |
| `/subcategories` | Deprecated path → redirect или «advanced browse» | Низкий |
| `/catalog` | Query: `mode`, `path`, `modelId`, filters | Средний |
| Новые routes | `/brand`, `/models` (опционально) | Низкий |
| Components | Новые: `BrandHub`, `CatalogFilters`, `SectionGrid` | Низкий |
| `SubcategoriesList` | Заменить / ограничить глубину | Средний |
| `catalog-url.ts` | Новые href builders | Низкий |
| Types | `CatalogMode`, `MainSection`, `CatalogFilters` | Низкий |

---

## 3. Новые модули (предлагаемая структура)

```
lib/catalog/
  sections.ts          # маппинг category_path → MainSection
  collapse-tree.ts     # схлопывание мелких листьев
  filters.ts           # типы и parse/build query
  vehicle-context.ts   # сохранённая модель (localStorage)

components/catalog/
  BrandHub.tsx         # Level 2 экран
  MainSectionGrid.tsx
  CatalogToolbar.tsx   # search + chips
  ModelGrid.tsx
  EpcEntry.tsx
  CategoryPickerSheet.tsx  # один уровень вместо рекурсии

app/brand/
  page.tsx             # ?brand=
app/models/
  page.tsx             # ?brand=
```

**Не трогать на первом этапе:** `ProductCard`, `ProductGrid` (только props расширить).

---

## 4. Миграция по фазам

### Фаза 0 — Подготовка (0.5 дня)

- [x] `catalog-analysis.md`, `catalog-ux-plan.md`, `catalog-refactor-plan.md`
- [ ] Добавить `lib/catalog/sections.ts` с unit-тестами маппинга path → section
- [ ] Feature flag: `NEXT_PUBLIC_CATALOG_UX_V2=true`

### Фаза 1 — Brand Hub (1–2 дня, низкий риск)

**Цель:** убрать обязательную рекурсию после выбора бренда.

1. Создать `BrandHub` с плитками: Поиск, Модели, Аксессуары, EPC, Одежда
2. `HomeBrands` → ссылка на `/brand?brand=` вместо `/subcategories?brand=`
3. Поиск на hub: inline `SearchBox` или кнопка → `/search`
4. Старый `/subcategories` оставить, добавить ссылку «Классическое дерево» (опционально)

**Файлы:**
- `components/catalog/HomeBrands.tsx` — href
- `app/brand/page.tsx` — новый
- `lib/catalog-url.ts` — `brandHubHref()`

**Hooks:** без изменений.

### Фаза 2 — Catalog modes (2–3 дня)

**Цель:** `/catalog` понимает `mode` и не требует `category` id.

1. `CatalogPageClient` читает `mode`, `path` (строка path, не numeric id)
2. `useProducts({ categoryPath: resolvedPath })` — уже поддерживается API
3. `CatalogToolbar` — chips: In stock, section-specific
4. Маппер: `mode=accessories` → `category_path` prefix из `sections.ts`

**Файлы:**
- `app/catalog/CatalogPageClient.tsx`
- `components/catalog/CatalogHeader.tsx`
- новый `CatalogToolbar.tsx`

**Hooks:** `useProducts` — добавить optional `enabled` при невалидном path (уже есть).

### Фаза 3 — Упростить категории (2 дня)

1. `collapse-tree.ts` — функция `getBrowsableNodes(tree, { minCount: 15, maxDepth: 4 })`
2. `CategoryPickerSheet` — один bottom sheet вместо `SubcategoriesList` рекурсии
3. `SubcategoriesList` — пометить deprecated или maxDepth=2

**Hooks:** `useCategoryTree` — оставить; обёртка `useBrowsableCategories(brand, mode)`.

### Фаза 4 — Models (1–2 дня)

1. `app/models/page.tsx` + `ModelGrid`
2. `useModels` — уже есть
3. Tap model → `/catalog?brand=&modelSlug=&search=` или saved vehicle context

**API:** без изменений.

### Фаза 5 — Compatibility (2–3 дня, зависит от list API)

1. `vehicle-context.ts` — zustand persist или localStorage
2. На `product/[id]` показать `fitson` блок
3. Client-side filter в `useProducts` если list items не содержат `fitson` — загрузка detail только для top N (осторожно с perf)

**Возможное улучшение API (вне фронта):** `fitson` в list response.

### Фаза 6 — EPC mode (1 день)

1. `EpcEntry` — search-only + top nodes
2. Отдельный `mode=epc` с предупреждением UX

### Фаза 7 — Полировка

- Skeletons в `QueryState`
- TG `BackButton` sync
- Analytics events (опционально)
- Удалить feature flag

---

## 5. Таблица: компонент → действие

| Компонент | Действие |
|-----------|----------|
| `HomeBrands.tsx` | Изменить ссылки → Brand Hub |
| `SubcategoriesList.tsx` | Deprecate / max depth / hidden behind flag |
| `CatalogHeader.tsx` | Breadcrumb из path string, не только id |
| `CategoryCard.tsx` | Без изменений или добавить `subtitle` prop |
| `ProductGrid.tsx` | Props: `categoryPath`, `mode`; memo `items` |
| `SearchBox.tsx` | SKU hint, optional history |
| `BrandPicker.tsx` | Использовать на hub + search |
| `BottomNav.tsx` | Без изменений |
| `ProductCard` / `product/page` | Без изменений; позже блок `fitson` |

---

## 6. Таблица: hooks → действие

| Hook | Действие |
|------|----------|
| `useBrands` | Без изменений |
| `useCategoryTree` | Без изменений |
| `useCategoryNode` | Заменить на `useCategoryPath` (query by path string) — опционально |
| `useProducts` | Без изменений; вызывать с `categoryPath` из section mapper |
| `useProduct` | Без изменений |
| `useSearch` | Без изменений |
| `useModels` / `useModel` | Подключить на `/models` |
| **Новый** `useCatalogContext` | brand + mode + vehicle + filters в одном месте |
| **Новый** `useBrowsableCategories` | collapsed tree |

---

## 7. API-вызовы (остаются те же)

| Действие | Endpoint (proxy) |
|----------|------------------|
| Дерево | `/api/catalog/accessories/categories/tree?brand=` |
| Список | `/api/catalog/accessories` или `/{brand}/accessories` |
| Поиск | `?search=` |
| Фильтр категории | `?category_path=` |
| Деталь | `/api/catalog/accessories/:id` |
| Модели | `/api/catalog/models` или `/{brand}/models` |

**Новых proxy routes не требуется** до появления новых backend endpoints.

---

## 8. URL-стратегия (обратная совместимость)

| Старый URL | Поведение после миграции |
|------------|--------------------------|
| `/subcategories?brand=canam` | Redirect → `/brand?brand=canam` или hub |
| `/subcategories?brand=canam&category=12` | Resolve id → path → `/catalog?path=…` |
| `/catalog?brand=canam&category=12` | Resolve id → path (одноразово) |
| `/search` | Без изменений |

Хелпер `resolveCategoryIdToPath(brand, id)` — использовать flat tree из `useCategoryTree`.

---

## 9. Риски и mitigation

| Риск | Mitigation |
|------|------------|
| Сломать deep links | Redirect layer + id→path resolver |
| Perf при больших списках | `per_page=20`, infinite query уже есть |
| Дубли имён в UI | Breadcrumb subtitle |
| EPC перегруз | Отдельный mode + search mandatory |
| Regression cart/checkout | Не трогать `cartStore` / checkout |
| CORS regression | Не вызывать upstream из browser |

---

## 10. Критерии готовности (Definition of Done)

- [ ] Happy path ≤ 3 тапа до товара (поиск SKU)
- [ ] Нет обязательной рекурсии > 2 экранов категорий
- [ ] EPC вынесен в отдельную плитку
- [ ] Модели доступны с экрана бренда
- [ ] Все существующие тесты/сборка проходят
- [ ] Proxy и hooks без удаления
- [ ] Старые URL редиректятся или работают

---

## 11. Оценка трудозатрат

| Фаза | Оценка |
|------|--------|
| 0–1 Brand Hub | 1–2 дня |
| 2 Catalog modes | 2–3 дня |
| 3 Collapse categories | 2 дня |
| 4 Models | 1–2 дня |
| 5 Compatibility | 2–3 дня |
| 6 EPC | 1 день |
| 7 Polish | 1–2 дня |
| **Итого** | **~10–15 дней** поэтапно |

Каждая фаза — отдельный PR, флаг `CATALOG_UX_V2`.

---

## 12. Следующий шаг (рекомендуется)

Начать с **Фазы 1 (Brand Hub)** — минимальный diff, сразу улучшает UX, не ломает API и proxy.

Согласовать с продуктом:
- оставлять ли «Классическое дерево» для power users
- порог `minCount` для схлопывания листьев (5 vs 15)
- обязателен ли EPC в MVP или только поиск по SKU
