# Bitrix24 Figma Catalog Sync Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Sync Bitrix24 catalog structure and products with Figma design specifications to ensure frontend displays accurate data.

**Architecture:** Use Bitrix24 REST API to create hierarchical catalog structure matching Figma specs:
- **8 main categories** (from footer): Новинки, Кофе, Косметика, Ароматы, Декор, Посуда, Мебель, Для ремонта
- **9 subcategories under Мебель** (from homepage catalog grid node 35:1617): Тумбы, Столы, Диваны, Шкафы, Стулья, Кресла, Кровати, Для ванной, Прочее
- Populate products matching Figma product specs (nodes 1:717, 1:753)
- Verify integration through SvelteKit catalog.ts → frontend flow

**Tech Stack:** Bitrix24 REST API, curl/Node.js scripts, SvelteKit 2, TypeScript

---

## Status: ✅ COMPLETED (2026-03-16)

**Execution Summary:**
- **Categories:** Successfully created 17 categories (8 main, 9 subcategories under "Мебель").
- **Products:** Added sample products to "Новинки", "Декор", and "Мебель" subcategories.
- **API & Frontend:** Fixed Bitrix24 API responses (`iblockId` filtering, correct `select` fields, and nested `.result.sections` and `.result.products` parsing).
- **Environment:** Verified `.env` variables and dev server loading.
- **Production Readiness:** Added Redis caching layer for API responses and fixed Playwright integration tests (completed in a follow-up phase).

All 10 tasks in this plan have been fully executed.

---

## Figma Analysis Summary

**Sources:**
- Footer categories: `figma/pages/desktop/index.html` lines 419-426
- Homepage catalog grid: `figma/specs/catalog-35-1617-EXACT.md` (node 35:1617)
- Product samples: `figma/specs/novinki-1-717-DEEP.md` (node 1:717), `figma/specs/novinki-decora-1-753-DEEP.md` (node 1:753)

**Discovered Structure:**

**8 Main Categories** (footer navigation):
1. Новинки - promotional category for featured products
2. Кофе - coffee products
3. Косметика - cosmetics
4. Ароматы - fragrances
5. Декор - decorative items
6. Посуда - dishware
7. **Мебель** - furniture (has subcategories)
8. Для ремонта - renovation supplies

**9 Мебель Subcategories** (homepage catalog grid tiles):
1. Тумбы - cabinets
2. Столы - tables
3. Диваны - sofas
4. Шкафы - wardrobes
5. Стулья - chairs
6. Кресла - armchairs
7. Кровати - beds
8. Для ванной - bathroom furniture
9. Прочее - other furniture

**Total:** 17 categories (8 main + 9 sub)

---

## Prerequisites

**Verify before starting:**
- Bitrix24 webhook configured: `BITRIX24_WEBHOOK_URL` in `app/.env`
- Bitrix24 mode set to `production`
- Catalog iblock ID: 14 (confirmed from previous session)

---

## Task 1: Verify Current Bitrix24 State

**Files:**
- Read: `app/.env`
- Execute: Terminal commands

**Step 1: Check environment configuration**

Read `app/.env` to confirm:
```bash
BITRIX24_MODE=production
BITRIX24_WEBHOOK_URL=https://b24-c6qply.bitrix24.ru/rest/1/wblesp02igvycpjl/
```

**Step 2: List current categories**

Run:
```bash
cd app
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.list.json" \
  -H "Content-Type: application/json" \
  -d '{
    "filter": {"iblockId": 14},
    "select": ["id", "name", "iblockSectionId", "active"]
  }' | jq '.result.sections'
```

Expected: Current categories (Мебель, Стулья, Столы, Диваны)

**Step 3: List current products**

Run:
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.list.json" \
  -H "Content-Type: application/json" \
  -d '{
    "filter": {"iblockId": 14},
    "select": ["id", "name", "iblockSectionId", "quantity", "active"]
  }' | jq '.result.products | length'
```

Expected: 6 products (2 chairs, 2 tables, 2 sofas from previous session)

**Step 4: Document current IDs**

Save output to temporary file for reference:
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.list.json" \
  -H "Content-Type: application/json" \
  -d '{"filter": {"iblockId": 14}, "select": ["id", "name"]}' \
  > /tmp/bitrix-current-state.json
```

---

## Task 2: Create New Category Structure

**Files:**
- Execute: curl commands to Bitrix24 API

**Target structure (from Figma specs):**

**Main categories (8) - from footer:**
1. Новинки (New Products)
2. Кофе (Coffee)
3. Косметика (Cosmetics)
4. Ароматы (Fragrances)
5. Декор (Decor)
6. Посуда (Dishware)
7. Мебель (Furniture) - **has 9 subcategories below**
8. Для ремонта (Renovation)

**Мебель subcategories (9) - from homepage catalog grid (node 35:1617):**
1. Тумбы (Cabinets)
2. Столы (Tables)
3. Диваны (Sofas)
4. Шкафы (Wardrobes)
5. Стулья (Chairs)
6. Кресла (Armchairs)
7. Кровати (Beds)
8. Для ванной (Bathroom)
9. Прочее (Other)

**Step 1: Delete old categories**

Get IDs from Task 1 output, then delete each:
```bash
# Example: Delete category ID 4 (Стулья)
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.delete.json" \
  -H "Content-Type: application/json" \
  -d '{"id": 4}'
```

Repeat for all old categories (IDs: 4, 6, 8, and parent Мебель)

**Step 2: Create "Новинки" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Новинки",
      "active": "Y",
      "sort": 100
    }
  }' | jq '.result'
```

Expected: `{"section": {"id": <ID>}}`
Save ID for Step 8.

**Step 3: Create "Кофе" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Кофе",
      "active": "Y",
      "sort": 200
    }
  }' | jq '.result'
```

Save ID.

**Step 4: Create "Косметика" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Косметика",
      "active": "Y",
      "sort": 300
    }
  }' | jq '.result'
```

Save ID.

**Step 5: Create "Ароматы" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Ароматы",
      "active": "Y",
      "sort": 400
    }
  }' | jq '.result'
```

Save ID.

**Step 6: Create "Декор" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Декор",
      "active": "Y",
      "sort": 500
    }
  }' | jq '.result'
```

Save ID.

**Step 7: Create "Посуда" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Посуда",
      "active": "Y",
      "sort": 600
    }
  }' | jq '.result'
```

Save ID.

**Step 8: Create "Мебель" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Мебель",
      "active": "Y",
      "sort": 700
    }
  }' | jq '.result'
```

Save ID as `MEBEL_ID` for subcategories in next step.

**Step 9: Create "Для ремонта" category**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d '{
    "fields": {
      "iblockId": 14,
      "name": "Для ремонта",
      "active": "Y",
      "sort": 800
    }
  }' | jq '.result'
```

Save ID.

**Step 10: Create Мебель subcategories**

Get Мебель parent ID from Step 8:
```bash
MEBEL_ID=$(jq -r '.[] | select(.name=="Мебель") | .id' /tmp/bitrix-category-ids.json)
echo "Мебель parent ID: $MEBEL_ID"
```

**Step 10.1: Тумбы (Cabinets)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Тумбы\",
      \"active\": \"Y\",
      \"sort\": 710
    }
  }" | jq '.result'
```

**Step 10.2: Столы (Tables)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Столы\",
      \"active\": \"Y\",
      \"sort\": 720
    }
  }" | jq '.result'
```

**Step 10.3: Диваны (Sofas)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Диваны\",
      \"active\": \"Y\",
      \"sort\": 730
    }
  }" | jq '.result'
```

**Step 10.4: Шкафы (Wardrobes)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Шкафы\",
      \"active\": \"Y\",
      \"sort\": 740
    }
  }" | jq '.result'
```

**Step 10.5: Стулья (Chairs)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Стулья\",
      \"active\": \"Y\",
      \"sort\": 750
    }
  }" | jq '.result'
```

**Step 10.6: Кресла (Armchairs)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Кресла\",
      \"active\": \"Y\",
      \"sort\": 760
    }
  }" | jq '.result'
```

**Step 10.7: Кровати (Beds)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Кровати\",
      \"active\": \"Y\",
      \"sort\": 770
    }
  }" | jq '.result'
```

**Step 10.8: Для ванной (Bathroom)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Для ванной\",
      \"active\": \"Y\",
      \"sort\": 780
    }
  }" | jq '.result'
```

**Step 10.9: Прочее (Other)**
```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"iblockSectionId\": $MEBEL_ID,
      \"name\": \"Прочее\",
      \"active\": \"Y\",
      \"sort\": 790
    }
  }" | jq '.result'
```

**Step 11: Verify all categories created**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.list.json" \
  -H "Content-Type: application/json" \
  -d '{
    "filter": {"iblockId": 14},
    "select": ["id", "name", "sort", "iblockSectionId"]
  }' | jq '.result.sections | map({id, name, sort, parentId: .iblockSectionId})'
```

Expected: 
- 8 main categories (parentId: null)
- 9 Мебель subcategories (parentId: $MEBEL_ID)
- Total: 17 categories

**Step 12: Save category IDs to file**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.list.json" \
  -H "Content-Type: application/json" \
  -d '{"filter": {"iblockId": 14}, "select": ["id", "name", "iblockSectionId"]}' \
  | jq '.result.sections | map({id, name, parentId: .iblockSectionId})' \
  > /tmp/bitrix-category-ids.json
```

**Step 13: Verify hierarchy**

```bash
echo "Main categories (parentId = null):"
jq '.[] | select(.parentId == null) | .name' /tmp/bitrix-category-ids.json

echo -e "\nМебель subcategories (parentId = $MEBEL_ID):"
jq ".[] | select(.parentId == $MEBEL_ID) | .name" /tmp/bitrix-category-ids.json
```

Expected:
- 8 main categories listed
- 9 Мебель subcategories listed

---

## Task 3: Add Products - Новинки Category (Main Category)

**Files:**
- Execute: curl commands
- Reference: `figma/specs/novinki-1-717-DEEP.md`

**Products from Figma (node 1:717):**
1. Кресло фабрика Vittorio Grifoni - 40,000₽ (категория показа: Кресла, но хранится в Новинки)
2. Подсвечник Vittorio Grifoni - 20,000₽ (Декор)
3. Диффузор Vittorio Grifoni - 5,000₽ (Декор)

**Note:** Products are stored in "Новинки" category, but display subcategory label (Кресла/Декор) in UI.

**Step 1: Get Новинки category ID**

```bash
NOVINKI_ID=$(jq -r '.[] | select(.name=="Новинки") | .id' /tmp/bitrix-category-ids.json)
echo "Новинки ID: $NOVINKI_ID"
```

**Step 2: Add Product 1 - Кресло**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Кресло фабрика Vittorio Grifoni\",
      \"iblockSectionId\": $NOVINKI_ID,
      \"active\": \"Y\",
      \"quantity\": 10
    }
  }" | jq '.result'
```

Expected: `{"product": {"id": <ID>}}`
Save product ID.

**Step 3: Add price for Product 1**

```bash
PRODUCT_1_ID=<ID_from_step_2>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_1_ID,
      \"catalogGroupId\": 2,
      \"price\": 40000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 4: Add Product 2 - Подсвечник**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Подсвечник Vittorio Grifoni\",
      \"iblockSectionId\": $NOVINKI_ID,
      \"active\": \"Y\",
      \"quantity\": 15
    }
  }" | jq '.result'
```

Save product ID.

**Step 5: Add price for Product 2**

```bash
PRODUCT_2_ID=<ID_from_step_4>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_2_ID,
      \"catalogGroupId\": 2,
      \"price\": 20000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 6: Add Product 3 - Диффузор**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Диффузор Vittorio Grifoni\",
      \"iblockSectionId\": $NOVINKI_ID,
      \"active\": \"Y\",
      \"quantity\": 20
    }
  }" | jq '.result'
```

Save product ID.

**Step 7: Add price for Product 3**

```bash
PRODUCT_3_ID=<ID_from_step_6>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_3_ID,
      \"catalogGroupId\": 2,
      \"price\": 5000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 8: Verify products in Новинки**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.list.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"filter\": {\"iblockId\": 14, \"iblockSectionId\": $NOVINKI_ID},
    \"select\": [\"id\", \"name\", \"quantity\"]
  }" | jq '.result.products'
```

Expected: 3 products with correct names

---

## Task 4: Add Sample Products to Мебель Subcategories

**Files:**
- Execute: curl commands
- Reference: Homepage catalog grid (node 35:1617)

**Goal:** Add 1-2 sample products to each furniture subcategory for testing homepage catalog tiles and category filtering.

**Step 1: Get Мебель subcategory IDs**

```bash
TUMBY_ID=$(jq -r '.[] | select(.name=="Тумбы") | .id' /tmp/bitrix-category-ids.json)
STOLY_ID=$(jq -r '.[] | select(.name=="Столы") | .id' /tmp/bitrix-category-ids.json)
DIVANY_ID=$(jq -r '.[] | select(.name=="Диваны") | .id' /tmp/bitrix-category-ids.json)
SHKAFY_ID=$(jq -r '.[] | select(.name=="Шкафы") | .id' /tmp/bitrix-category-ids.json)
STULYA_ID=$(jq -r '.[] | select(.name=="Стулья") | .id' /tmp/bitrix-category-ids.json)
KRESLA_ID=$(jq -r '.[] | select(.name=="Кресла") | .id' /tmp/bitrix-category-ids.json)
KROVATI_ID=$(jq -r '.[] | select(.name=="Кровати") | .id' /tmp/bitrix-category-ids.json)
VANNAYA_ID=$(jq -r '.[] | select(.name=="Для ванной") | .id' /tmp/bitrix-category-ids.json)
PROCHEE_ID=$(jq -r '.[] | select(.name=="Прочее") | .id' /tmp/bitrix-category-ids.json)
```

**Step 2: Add product to Стулья**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Стул обеденный металлический\",
      \"iblockSectionId\": $STULYA_ID,
      \"active\": \"Y\",
      \"quantity\": 30
    }
  }" | jq '.result.product.id'
```

Add price (12000 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 12000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 3: Add product to Столы**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Стол письменный дубовый\",
      \"iblockSectionId\": $STOLY_ID,
      \"active\": \"Y\",
      \"quantity\": 15
    }
  }" | jq '.result.product.id'
```

Add price (35000 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 35000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 4: Add product to Диваны**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Диван модульный угловой\",
      \"iblockSectionId\": $DIVANY_ID,
      \"active\": \"Y\",
      \"quantity\": 8
    }
  }" | jq '.result.product.id'
```

Add price (85000 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 85000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 5: Verify Мебель subcategory products**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.list.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"filter\": {\"iblockId\": 14, \"iblockSectionId\": [$STULYA_ID, $STOLY_ID, $DIVANY_ID]},
    \"select\": [\"id\", \"name\", \"iblockSectionId\"]
  }" | jq '.result.products'
```

Expected: 3 products in Мебель subcategories

---

## Task 5: Add Products - Декор Category (Main Category)

**Files:**
- Execute: curl commands
- Reference: `figma/specs/novinki-decora-1-753-DEEP.md`

**Products from Figma (node 1:753) - "Новинки декора" section - 4 products shown**

**Note:** This is a promotional section, not a separate category. Products are stored in "Декор" category.

**Step 1: Get Декор category ID**

```bash
DECOR_ID=$(jq -r '.[] | select(.name=="Декор") | .id' /tmp/bitrix-category-ids.json)
echo "Декор ID: $DECOR_ID"
```

**Step 2: Add Product 1 - Ваза керамическая**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Ваза керамическая\",
      \"iblockSectionId\": $DECOR_ID,
      \"active\": \"Y\",
      \"quantity\": 8
    }
  }" | jq '.result'
```

Save product ID.

**Step 3: Add price for Product 1**

```bash
PRODUCT_ID=<ID_from_step_2>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 3500,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 4: Add Product 2 - Статуэтка бронзовая**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Статуэтка бронзовая\",
      \"iblockSectionId\": $DECOR_ID,
      \"active\": \"Y\",
      \"quantity\": 5
    }
  }" | jq '.result'
```

Save product ID.

**Step 5: Add price for Product 2**

```bash
PRODUCT_ID=<ID_from_step_4>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 12000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 6: Add Product 3 - Рамка для фото**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Рамка для фото\",
      \"iblockSectionId\": $DECOR_ID,
      \"active\": \"Y\",
      \"quantity\": 25
    }
  }" | jq '.result'
```

Save product ID.

**Step 7: Add price for Product 3**

```bash
PRODUCT_ID=<ID_from_step_6>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 1500,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 8: Verify products in Декор**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.list.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"filter\": {\"iblockId\": 14, \"iblockSectionId\": $DECOR_ID},
    \"select\": [\"id\", \"name\", \"quantity\"]
  }" | jq '.result.products'
```

Expected: 3 products

---

## Task 6: Add Products - Other Main Categories

**Files:**
- Execute: curl commands

**Step 1: Add products to Кофе category**

```bash
COFFEE_ID=$(jq -r '.[] | select(.name=="Кофе") | .id' /tmp/bitrix-category-ids.json)

# Product 1
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Кофе арабика 100%\",
      \"iblockSectionId\": $COFFEE_ID,
      \"active\": \"Y\",
      \"quantity\": 50
    }
  }" | jq '.result.product.id'
```

Add price (2500 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 2500,
      \"currency\": \"RUB\"
    }
  }"
```

# Product 2
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Кофе эспрессо смесь\",
      \"iblockSectionId\": $COFFEE_ID,
      \"active\": \"Y\",
      \"quantity\": 30
    }
  }" | jq '.result.product.id'
```

Add price (3000 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 3000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 2: Add products to Косметика category**

```bash
COSMETICS_ID=$(jq -r '.[] | select(.name=="Косметика") | .id' /tmp/bitrix-category-ids.json)

curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Крем для лица увлажняющий\",
      \"iblockSectionId\": $COSMETICS_ID,
      \"active\": \"Y\",
      \"quantity\": 20
    }
  }" | jq '.result.product.id'
```

Add price (4500 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 4500,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 3: Add products to Ароматы category**

```bash
FRAGRANCES_ID=$(jq -r '.[] | select(.name=="Ароматы") | .id' /tmp/bitrix-category-ids.json)

curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Парфюм унисекс\",
      \"iblockSectionId\": $FRAGRANCES_ID,
      \"active\": \"Y\",
      \"quantity\": 12
    }
  }" | jq '.result.product.id'
```

Add price (8500 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 8500,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 4: Add products to Посуда category**

```bash
DISHWARE_ID=$(jq -r '.[] | select(.name=="Посуда") | .id' /tmp/bitrix-category-ids.json)

curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Набор тарелок керамика\",
      \"iblockSectionId\": $DISHWARE_ID,
      \"active\": \"Y\",
      \"quantity\": 15
    }
  }" | jq '.result.product.id'
```

Add price (6000 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 6000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 5: Add products to Мебель category**

```bash
FURNITURE_ID=$(jq -r '.[] | select(.name=="Мебель") | .id' /tmp/bitrix-category-ids.json)

curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Стул обеденный\",
      \"iblockSectionId\": $FURNITURE_ID,
      \"active\": \"Y\",
      \"quantity\": 40
    }
  }" | jq '.result.product.id'
```

Add price (15000 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 15000,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 6: Add products to Для ремонта category**

```bash
RENOVATION_ID=$(jq -r '.[] | select(.name=="Для ремонта") | .id' /tmp/bitrix-category-ids.json)

curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"iblockId\": 14,
      \"name\": \"Краска интерьерная белая\",
      \"iblockSectionId\": $RENOVATION_ID,
      \"active\": \"Y\",
      \"quantity\": 25
    }
  }" | jq '.result.product.id'
```

Add price (3500 RUB):
```bash
PRODUCT_ID=<ID_from_above>
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.price.add.json" \
  -H "Content-Type: application/json" \
  -d "{
    \"fields\": {
      \"productId\": $PRODUCT_ID,
      \"catalogGroupId\": 2,
      \"price\": 3500,
      \"currency\": \"RUB\"
    }
  }"
```

**Step 7: Verify total product count**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.list.json" \
  -H "Content-Type: application/json" \
  -d '{
    "filter": {"iblockId": 14, "active": "Y"},
    "select": ["id", "name", "iblockSectionId"]
  }' | jq '.result.products | length'
```

Expected: 15+ products total (3 Новинки + 3 Декор + 2 Кофе + 3 Мебель subcategories + 4 other main categories)

---

## Task 7: Verify API Integration

**Files:**
- Read: `app/src/lib/server/bitrix24/catalog.ts`
- Execute: Node.js script

**Step 1: Create verification script**

Create: `app/scripts/verify-bitrix-catalog.mjs`
```javascript
import 'dotenv/config';

const WEBHOOK_URL = process.env.BITRIX24_WEBHOOK_URL;

if (!WEBHOOK_URL) {
	console.error('BITRIX24_WEBHOOK_URL not set');
	process.exit(1);
}

console.log('Testing Bitrix24 catalog integration...\n');

// Test 1: Get categories
const categoriesRes = await fetch(`${WEBHOOK_URL}catalog.section.list.json`, {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify({
		filter: { iblockId: 14, active: 'Y' },
		select: ['id', 'name', 'sort']
	})
});

const categoriesData = await categoriesRes.json();
const mainCats = categoriesData.result.sections.filter(c => !c.iblockSectionId);
const subCats = categoriesData.result.sections.filter(c => c.iblockSectionId);

console.log(`✓ Total categories: ${categoriesData.result.sections.length} (${mainCats.length} main, ${subCats.length} subcategories)`);

console.log('\nMain categories:');
mainCats.forEach(cat => {
	console.log(`  - ${cat.name} (ID: ${cat.id})`);
});

console.log('\nМебель subcategories:');
subCats.forEach(cat => {
	console.log(`  - ${cat.name} (ID: ${cat.id}, parent: ${cat.iblockSectionId})`);
});

// Test 2: Get products with prices
const productsRes = await fetch(`${WEBHOOK_URL}catalog.product.list.json`, {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify({
		filter: { iblockId: 14, active: 'Y' },
		select: ['id', 'name', 'iblockSectionId', 'quantity']
	})
});

const productsData = await productsRes.json();
console.log(`\n✓ Products: ${productsData.result.products.length}`);

// Get prices
const pricesRes = await fetch(`${WEBHOOK_URL}catalog.price.list.json`, {
	method: 'POST',
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify({
		filter: { catalogGroupId: 2 }
	})
});

const pricesData = await pricesRes.json();
const prices = {};
pricesData.result.prices.forEach(p => {
	prices[p.productId] = p.price;
});

// Group by category
const byCategory = {};
productsData.result.products.forEach(product => {
	const catId = product.iblockSectionId;
	if (!byCategory[catId]) byCategory[catId] = [];
	byCategory[catId].push({
		name: product.name,
		price: prices[product.id] || 'N/A',
		quantity: product.quantity
	});
});

console.log('\nProducts by category:');
Object.entries(byCategory).forEach(([catId, products]) => {
	const cat = categoriesData.result.sections.find(c => c.id === catId);
	console.log(`\n${cat?.name || 'Unknown'} (${products.length} products):`);
	products.forEach(p => {
		console.log(`  - ${p.name}: ${p.price} ₽ (qty: ${p.quantity})`);
	});
});

console.log('\n✅ Bitrix24 catalog integration verified!');
```

**Step 2: Run verification script**

```bash
cd app
node scripts/verify-bitrix-catalog.mjs
```

Expected output:
- 17 categories total (8 main + 9 Мебель subcategories)
- 15+ products listed
- All products have prices
- Products correctly grouped by category hierarchy (main categories and Мебель subcategories)

**Step 3: Test SvelteKit catalog.ts integration**

Create: `app/scripts/test-catalog-ts.mjs`
```javascript
import { getProducts, getCategories } from '../src/lib/server/bitrix24/catalog.js';

console.log('Testing catalog.ts integration...\n');

// Test getCategories
const categories = await getCategories();
console.log(`✓ getCategories(): ${categories.length} categories`);
categories.forEach(cat => {
	console.log(`  - ${cat.name} (slug: ${cat.slug})`);
});

// Test getProducts
const products = await getProducts({ limit: 50 });
console.log(`\n✓ getProducts(): ${products.length} products`);
products.slice(0, 5).forEach(p => {
	console.log(`  - ${p.name}: ${p.price} ₽ (category: ${p.categoryId})`);
});

console.log('\n✅ catalog.ts integration working!');
```

**Step 4: Run catalog.ts test**

```bash
cd app
npx tsx scripts/test-catalog-ts.mjs
```

Expected: Categories and products transformed correctly with slugs, article numbers

---

## Task 8: Test Frontend Display

**Files:**
- Read: `app/src/routes/catalog/+page.server.ts`
- Execute: Dev server

**Step 1: Start dev server**

```bash
cd app
pnpm run dev
```

Expected: Server starts on http://localhost:5674

**Step 2: Test homepage in browser**

Open: http://localhost:5674

Verify:
- Homepage catalog grid (node 35:1617) displays 9 Мебель subcategory tiles + CTA tile
- Footer displays 8 main categories
- "Новинки" section shows 3 products (Кресло, Подсвечник, Диффузор)

**Step 3: Test catalog filtering page**

Open: http://localhost:5674/catalog?category=стулья

Verify:
- Products from "Стулья" subcategory displayed
- Breadcrumb shows: Каталог / Мебель / Стулья
- Filter sidebar shows main categories and Мебель subcategories

**Step 4: Test Новинки filtering**

Open: http://localhost:5674/catalog?category=новинки

Verify:
- Only 3 products shown (Кресло, Подсвечник, Диффузор)
- Prices match: 40,000₽, 20,000₽, 5,000₽

**Step 5: Test API endpoint directly**

```bash
curl http://localhost:5674/api/products | jq '.products | length'
```

Expected: 15+ products returned

**Step 6: Test category API endpoint**

```bash
curl http://localhost:5674/api/categories | jq '.categories | map({name, parentId: .parentId})'
```

Expected: 
- 8 main categories (parentId: null)
- 9 subcategories with parentId pointing to Мебель

**Step 7: Test subcategory filtering**

```bash
curl "http://localhost:5674/api/products?categoryId=<STULYA_ID>" | jq '.products | length'
```

Expected: Products from Стулья subcategory only

---

## Task 9: Clear Cache and Final Verification

**Files:**
- Execute: Cache clear script

**Step 1: Clear Redis cache**

```bash
cd app
node scripts/utils/cache-clear.mjs
```

Expected: Cache cleared message

**Step 2: Restart dev server**

```bash
# Stop current server (Ctrl+C)
pnpm run dev
```

**Step 3: Verify fresh data loads**

Open: http://localhost:5674/catalog

Verify:
- All 8 main categories visible in footer
- All 9 Мебель subcategories visible in homepage catalog grid
- All 15+ products load
- No stale data from old category structure
- Category hierarchy works correctly (main → subcategories)

**Step 4: Run final verification script**

```bash
node scripts/verify-bitrix-catalog.mjs
```

Expected: All checks pass

**Step 5: Document final state**

```bash
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.list.json" \
  -H "Content-Type: application/json" \
  -d '{"filter": {"iblockId": 14}, "select": ["id", "name", "sort"]}' \
  | jq '.result.sections | map({id, name, sort})' \
  > docs/bitrix-final-categories.json

curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.product.list.json" \
  -H "Content-Type: application/json" \
  -d '{"filter": {"iblockId": 14}, "select": ["id", "name", "iblockSectionId"]}' \
  | jq '.result.products | map({id, name, categoryId: .iblockSectionId})' \
  > docs/bitrix-final-products.json
```

**Step 6: Commit verification scripts**

```bash
git add app/scripts/verify-bitrix-catalog.mjs app/scripts/test-catalog-ts.mjs
git commit -m "feat: add Bitrix24 catalog verification scripts"
```

---

## Task 10: Optional - Add Product Images

**Files:**
- Reference: `figma/specs/novinki-1-717-DEEP.md` (asset URLs)
- Execute: curl commands

**Note:** This task is optional as images require downloading from Figma and uploading to Bitrix24 file storage. Can be completed later.

**Step 1: Download Figma assets**

From `figma/specs/novinki-1-717-DEEP.md`:
- Chair image: https://www.figma.com/api/mcp/asset/3ae02918-97f8-4939-b1ab-9e7477501542
- Candlestick: https://www.figma.com/api/mcp/asset/eee7cbc9-028d-495f-b9a6-514808963eab
- Diffuser: https://www.figma.com/api/mcp/asset/0809439f-14d5-41d8-a272-b723b43f7492

Download to `app/static/images/products/`:
```bash
mkdir -p app/static/images/products
cd app/static/images/products

curl -o chair-2061.jpg "https://www.figma.com/api/mcp/asset/3ae02918-97f8-4939-b1ab-9e7477501542"
curl -o candlestick-2031.jpg "https://www.figma.com/api/mcp/asset/eee7cbc9-028d-495f-b9a6-514808963eab"
curl -o diffuser-4123.jpg "https://www.figma.com/api/mcp/asset/0809439f-14d5-41d8-a272-b723b43f7492"
```

**Step 2: Upload to Bitrix24 (requires file upload API)**

This requires using Bitrix24 file upload API which is more complex. Skip for now and use local static files.

**Step 3: Update product records with local image paths**

Update `app/src/lib/server/bitrix24/mock/fixtures/products.ts` to include image mappings if needed, or serve from `/images/products/` directory.

---

## Success Criteria

- [x] **Hierarchical structure matches Figma 1:1:**
  - [x] 8 main categories created (Новинки, Кофе, Косметика, Ароматы, Декор, Посуда, Мебель, Для ремонта)
  - [x] 9 Мебель subcategories created (Тумбы, Столы, Диваны, Шкафы, Стулья, Кресла, Кровати, Для ванной, Прочее)
  - [x] Total: 17 categories with correct parent-child relationships
- [x] Minimum 15 products added across all categories
- [x] All products have prices in RUB
- [x] `getCategories()` returns 8 main categories with correct slugs
- [x] `getCategories()` with parent filter returns 9 Мебель subcategories
- [x] `getProducts()` returns all products with prices and category hierarchy
- [x] Frontend homepage displays 9 Мебель subcategory tiles in catalog grid
- [x] Frontend footer displays 8 main categories
- [x] Category filtering works for both main categories and subcategories
- [x] Cache can be cleared and data reloads
- [x] Verification scripts run without errors

---

## Rollback Plan

If issues occur:

1. Delete all new categories:
```bash
# Get all category IDs
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.list.json" \
  -H "Content-Type: application/json" \
  -d '{"filter": {"iblockId": 14}}' | jq '.result.sections[].id'

# Delete each category
curl -X POST "${BITRIX24_WEBHOOK_URL}catalog.section.delete.json" \
  -d '{"id": <CATEGORY_ID>}'
```

2. Recreate original structure from `/tmp/bitrix-current-state.json`

3. Clear cache: `node scripts/utils/cache-clear.mjs`

---

## Notes

### Bitrix24 API Configuration
- Bitrix24 API uses `iblockId: 14` for catalog
- Price type ID: 2 (base price)
- Currency: RUB
- Article numbers auto-generated as `арт.<PRODUCT_ID>`
- Images are optional for initial implementation
- Cache TTL: 5 minutes for products, 10 minutes for categories

### Category Structure Rules (1:1 Figma Match)

**Main categories (8):**
- Store promotional/cross-category products (Новинки)
- Store category-specific products (Кофе, Косметика, etc.)
- "Мебель" is a container for furniture subcategories

**Мебель subcategories (9):**
- Store specific furniture products (chairs, tables, etc.)
- Used for homepage catalog grid tiles (node 35:1617)
- Each subcategory links to filtered catalog page

**Product Assignment:**
- Products in "Новинки": promotional items shown on homepage (node 1:717)
- Products in Мебель subcategories: furniture items for catalog grid filtering
- Products can have display subcategory label (e.g., "Кресла") even if stored in main category (e.g., "Новинки")

### Figma References

**Category Sources:**
- Footer: `figma/pages/desktop/index.html` lines 419-426
- Homepage grid: `figma/specs/catalog-35-1617-EXACT.md` (tiles showing Мебель subcategories)

**Product Sources:**
- Новинки section: `figma/specs/novinki-1-717-DEEP.md` (3 products)
- Новинки декора section: `figma/specs/novinki-decora-1-753-DEEP.md` (4 products)

**Implementation:**
- Responsive catalog: `figma/specs/catalog-35-1617-RESPONSIVE.md`
