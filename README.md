# Garantovany najem - online pilot

Toto je online pilotni verze aplikace. Oproti puvodnimu souboru `index.html` bezi pres maly server a uklada data do sdileneho souboru:

`data/garant-najem-data.json`

## Spusteni na pocitaci

```bash
npm start
```

Pak otevrit:

`http://127.0.0.1:4173`

## Testovaci pristupy pro budouci prihlaseni

Tyto pristupy jsou zatim pripravene v serveru pro pilot a dalsi krok bude napojit je na viditelne prihlaseni v aplikaci:

- Spravce: `semreal-admin`
- Asistence: `semreal-test`
- Vlastnik: `vlastnik-test`
- Najemnik: `najemnik-test`

## Nasazeni jako odkaz

Pro skutecny odkaz pro asistenci je potreba tuto slozku nasadit na hosting, ktery umi spustit Node.js aplikaci. Vhodne pro pilot:

- Render
- Railway
- Fly.io
- vlastni VPS/server

Po nasazeni budou ty i asistence otevirat stejnou webovou adresu a pracovat se stejnymi daty.
