# AQS Dictionary

**AQS (Account Quality Score)** — оценка качества аккаунта инфлюенсера на основе Engagement Rate и размера аудитории.

## Логика

AQS вычисляется по lookup-таблице: строка = диапазон ER%, столбец = диапазон followers.

Чем больше аккаунт, тем ниже порог ER для высокого AQS (для аккаунта с 300M подписчиков даже 0.3% ER = миллионы лайков).

### Особые случаи

- **50M+ followers, ER < 0.5%**: пропорциональная шкала (0.1% шаг = 20 AQS)
  - ER < 0.1% → AQS = 0
  - ER 0.1-0.2% → AQS = 20
  - ER 0.2-0.3% → AQS = 40
  - ER 0.3-0.4% → AQS = 60
  - ER 0.4-0.5% → AQS = 80

### Примеры

| Профиль | Followers | ER% | AQS |
|---|---|---|---|
| cristiano | 665M | 0.756 | 100 |
| arianagrande | 373M | 0.362 | 60 |
| kyliejenner | 392M | 0.431 | 80 |
| kimkardashian | 355M | 0.152 | 20 |
| selenagomez | 418M | 1.155 | 100 |

## Файлы

- `src/calculateAqs.ts` — TypeScript реализация
- `src/aqsDictionary.json` — таблица в JSON формате
- `src/calculateAqs.painless` — Painless (OpenSearch) скрипт для bulk update

## Использование

ER передаётся в **процентах** (0.755 = 0.755%, НЕ 0.00755).

```typescript
import { calculateAqs } from './calculateAqs'

calculateAqs(0.755, 665_000_000) // → 100 (cristiano)
calculateAqs(0.362, 373_000_000) // → 60  (arianagrande)
```
