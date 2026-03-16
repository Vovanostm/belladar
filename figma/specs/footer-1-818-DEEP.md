# Footer Section — Deep Specification (Figma Node 1:818)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:818 (footer)  
**Component**: Full footer with form  
**Date**: 2026-03-13

---

## 1. Node Hierarchy (from get_metadata)

```
footer (1:818) — x:0, y:7331, 1440×420px
├── Text copyright (1:819) — x:20, y:356, 442×48px
├── Text "Политика конфиденциальности" (1:820) — x:1233, y:388, 187×16px
├── Text "Связаться с нами" (1:821) — x:1100, y:70, 144×21px
├── Frame 1091 (1:822) — Columns: Контакты, Меню, Категории — x:376, y:70, 318×239px
│   ├── Frame 1088 (1:823) — Контакты — 87×111px
│   │   ├── Text "Контакты" (1:824)
│   │   └── Frame 1086 (1:825) — +7 921..., mail@mail.ru
│   ├── Frame 1085 (1:829) — Меню — 56×187px
│   │   ├── Text "Меню" (1:830)
│   │   └── Frame 1084 (1:831) — Главная, Каталог, ...
│   └── Frame 1090 (1:838) — Категории — 81×239px
│       ├── Text "Категории" (1:839)
│       └── Frame 1084 (1:840) — Новинки, Кофе, ...
├── Frame 1089 (1:849) — Address + hours — x:21, y:146, 161×84px
│   ├── Text address (1:850)
│   ├── Text "Пн-Пт: 8:30-17:00" (1:851)
│   └── Text "Сб: 9:00-16:00" (1:852)
├── Frame 149 (1:853) — Input "Ваше имя" — x:1100, y:121, 320×28px
├── Frame 150 (1:856) — Input "Номер" — x:1100, y:170, 320×28px
├── Frame 151 (1:859) — Input "E-mail" — x:1100, y:219, 320×28px
├── Frame 152 (1:862) — Checkbox + consent — x:1100, y:268, 320×32px
├── Text "Отправить" (1:867) — x:1100, y:316, 74×18px
└── Logo "w160nb5k5tmh7i5hjj 2" (1:868) — x:20, y:59, 216×61.7px
```

---

## 2. Exact Coordinates (relative to section origin 0,0)

| Node | Element | X | Y | Width | Height |
|------|---------|---|---|-------|--------|
| 1:818 | Footer frame | 0 | 0 | 1440 | 420 |
| 1:868 | Logo | 20 | 59 | 216 | 61.7 |
| 1:821 | "Связаться с нами" | 1100 | 70 | 144 | 21 |
| 1:822 | Columns (Контакты, Меню, Категории) | 376 | 70 | 318 | 239 |
| 1:849 | Address + hours | 21 | 146 | 161 | 84 |
| 1:853 | Input "Ваше имя" | 1100 | 121 | 320 | 28 |
| 1:856 | Input "Номер" | 1100 | 170 | 320 | 28 |
| 1:859 | Input "E-mail" | 1100 | 219 | 320 | 28 |
| 1:862 | Checkbox + consent | 1100 | 268 | 320 | 32 |
| 1:867 | "Отправить" button | 1100 | 316 | 74 | 18 |
| 1:819 | Copyright + disclaimer | 20 | 356 | 442 | 48 |
| 1:820 | "Политика конфиденциальности" | 1233 | 388 | 187 | 16 |

**Column gaps**: 47px between Контакты, Меню, Категории

---

## 3. Typography (from get_design_context)

| Node | Text | Font | Size | Weight | Color | Tracking |
|------|------|------|------|--------|-------|----------|
| 1:821 | Связаться с нами | Inter Regular | 16px | normal | white | -0.16px |
| 1:824, 830, 839 | Column headers | Inter Regular | 16px | normal | white | -0.16px |
| 1:825 | Contact details | Pais Alt Regular | 12px | normal | white | -0.12px |
| 1:831, 840 | List items | Inter Regular | 12px | normal | white | — |
| 1:850, 851, 852 | Address, hours | Inter Regular | 12px | normal | white | — |
| 1:854, 857, 860 | Input labels | Inter Regular | 12px | normal | rgba(255,255,255,0.5) | — |
| 1:866 | Consent text | Inter Regular | 12px | normal | white | — |
| 1:867 | Отправить | Inter Regular | 14px | normal | white | —, underline |
| 1:819 | Copyright | Inter Regular | 12px | normal | rgba(255,255,255,0.5) | -0.12px |
| 1:820 | Privacy link | Inter Regular | 12px | normal | rgba(255,255,255,0.5) | — |

---

## 4. Spacing

| Element | Value |
|---------|-------|
| Gap between columns | 47px |
| Gap header → list (Контакты, Меню, Категории) | 20px |
| Gap list items (Меню, Категории) | 10px |
| Gap contact items | 11px |
| Gap address lines | 10px |
| Input fields vertical spacing | 49px (121→170→219) |
| Gap label → underline | 12px |
| Checkbox → consent text | 8px |

---

## 5. Text Nodes (All)

| Node | Text |
|------|------|
| 1:821 | Связаться с нами |
| 1:824 | Контакты |
| 1:826, 827 | +7 921 123 13 12 |
| 1:828 | mail@mail.ru |
| 1:830 | Меню |
| 1:832–837 | Главная, Каталог, Проекты, О нас, Блог, Контакты |
| 1:839 | Категории |
| 1:841–848 | Новинки, Кофе, Косметика, Ароматы, Декор, Посуда, Мебель, Для ремонта |
| 1:850 | Российская Федерация 123123 г. Москва ул. Ленина, 1 |
| 1:851 | Пн-Пт: 8:30-17:00 |
| 1:852 | Сб: 9:00-16:00 |
| 1:854 | Ваше имя |
| 1:857 | Номер |
| 1:860 | E-mail |
| 1:866 | Нажимая кнопку «Отправить» я соглашаюсь с политикой конфиденциальности сайта |
| 1:867 | Отправить |
| 1:819 | Белледар © 2025 Внимание, копирование и использование фотоматериалов запрещено. Согласно Федерального закона №38-ФЗ «О Рекламе» |
| 1:820 | Политика конфиденциальности |

---

## 6. Asset URLs (from get_design_context)

| Asset | URL |
|-------|-----|
| Input underline (Line 14) | https://www.figma.com/api/mcp/asset/54ba36e8-3024-4dad-9026-d1343ce4e9fc |
| Checkbox (Frame 267) | https://www.figma.com/api/mcp/asset/8d924379-f7f3-45f5-8545-15739a38bec7 |
| Logo (Group) | https://www.figma.com/api/mcp/asset/1dcf1cbb-a88e-4861-a4c2-1bcc72c928d4 |
| Logo (Group 1) | https://www.figma.com/api/mcp/asset/8b060a90-cf0e-45ac-85d0-1b949c37d2fe |
| Logo (Group 2) | https://www.figma.com/api/mcp/asset/d96d06c9-706e-45a2-b7b9-d364ec1933c9 |

*Assets expire in 7 days — download to `app/static/images/` for production.*

---

## 7. Design Tokens Mapping

| Figma Value | Design System Token |
|-------------|---------------------|
| #191e39 | `--color-primary-dark` (background) |
| white | Light text on dark |
| rgba(255,255,255,0.5) | Secondary/muted text |

---

## 8. Form Structure

```
Form (1100, 121) — 320px width
├── Input "Ваше имя" — label 12px, underline
├── Input "Номер" — 49px below
├── Input "E-mail" — 49px below
├── Checkbox + consent — 49px below
└── "Отправить" button — 48px below, underlined
```

---

## 9. Layout Summary

- **Background**: #191e39 (primary-dark)
- **5 columns**: Logo+address | Контакты | Меню | Категории | Form
- **Bottom bar**: Copyright left, Privacy link right
- **Logo**: 216×61.7px at (20, 59)
