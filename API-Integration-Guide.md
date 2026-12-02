# Vertex Commerce ERP: Accounting Integration API

Para sa mga ka-grupo na magkokonekta ng kanilang system sa Accounting module.

## 1. Mga detalye ng koneksyon

| Item | Value |
|---|---|
| Base URL | `http://52.63.85.26/api/accounting/integration` |
| Authentication | Header na `X-API-Key: <key ng system mo>` |
| Format | JSON (`Content-Type: application/json` kapag POST) |
| Systems na may key | `sales`, `inventory`, `hr` |

Hihingin mo ang key mo kay CJ nang private. Huwag ilagay ang key sa GitHub, screenshot, o group chat.
Mas ligtas kung ang backend (server) ng system mo ang tatawag, hindi ang browser. Kung naka-`https` ang website mo, haharangin ng browser ang tawag sa `http`, kaya sa backend talaga dapat.

## 2. Endpoints

| Method | Path | Gamit |
|---|---|---|
| GET | `/ping` | Subukan kung tama ang URL at key |
| GET | `/accounts` | Listahan ng active na accounts (Chart of Accounts) |
| POST | `/transactions` | Magpadala ng transaction, magiging journal entry |
| GET | `/journal-entries` | Basahin ang mga entry. Filters: `source`, `reference`, `type`, `page`, `limit` (max 100) |

## 3. POST /transactions

| Field | Required | Paliwanag |
|---|---|---|
| `reference` | oo | Unique na ID sa system mo (hal. `PO-0001`) |
| `type` | oo | Uri ng event (hal. `sale`, `purchase`, `payroll`) |
| `date` | oo | `YYYY-MM-DD` |
| `description` | oo | Maikling paliwanag |
| `lines` | oo | Hindi bababa sa 2 linya |
| `lines[].account_code` | oo | Code mula sa `/accounts` |
| `lines[].debit` / `credit` | isa lang bawat linya | Positibong halaga |
| `lines[].description` | hindi | Paliwanag ng linya |

Dapat **pantay ang total debit at total credit**.

**Walang double posting:** kapag ipinadala ulit ang parehong `reference` at `type` mula sa parehong system, walang bagong entry. Ibabalik ang luma na may `"duplicate": true`. Ligtas mag-retry.

### Mga halimbawa

Sales / POS (benta na cash, may 12% VAT):

```json
{
  "reference": "SO-0001",
  "type": "sale",
  "date": "2026-11-28",
  "description": "POS sale SO-0001",
  "lines": [
    { "account_code": "1000", "debit": 1120 },
    { "account_code": "4000", "credit": 1000 },
    { "account_code": "2200", "credit": 120 }
  ]
}
```

Inventory / Procurement (bumili ng paninda, utang sa supplier):

```json
{
  "reference": "PO-0001",
  "type": "purchase",
  "date": "2026-11-28",
  "description": "Stock received PO-0001",
  "lines": [
    { "account_code": "1200", "debit": 5000 },
    { "account_code": "1400", "debit": 600 },
    { "account_code": "2000", "credit": 5600 }
  ]
}
```

HR / Payroll (sahod na may kaltas):

```json
{
  "reference": "PAY-2026-11",
  "type": "payroll",
  "date": "2026-11-28",
  "description": "Payroll November 2026",
  "lines": [
    { "account_code": "6000", "debit": 20000 },
    { "account_code": "2400", "credit": 1500 },
    { "account_code": "2300", "credit": 500 },
    { "account_code": "1010", "credit": 18000 }
  ]
}
```

Sample ng pagtawag mula sa JavaScript backend:

```js
const res = await fetch(
  'http://52.63.85.26/api/accounting/integration/transactions',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.ACCOUNTING_API_KEY
    },
    body: JSON.stringify(transaction)
  }
);
console.log(res.status, await res.json());
```

## 4. Mga sagot ng server

| Status | Ibig sabihin |
|---|---|
| 201 | Na-post ang bagong entry |
| 200 | Success (kapag POST, duplicate ito at walang bagong entry) |
| 401 | Mali o walang API key |
| 422 | Mali ang data (hindi balanse, maling account code, maling date, kulang na field) |
| 500 | Error sa server, sabihan si CJ |

Kapag nagkamali ng post, hindi ito mabubura. Magpadala ng bagong transaction na baliktad ang debit at credit, gamit ang ibang `reference` (hal. `SO-0001-REV`).
