# Minha Biblioteca de Jogos 🎮

App Android (Capacitor 6) com a biblioteca do Ed: **748 jogos adquiridos**
(Epic 432, Steam 142, GOG 148, Xbox 26), base limpa de 15/12/2026 —
só jogos adquiridos, sem DLCs/pacotes/ferramentas.

## O que tem

- **Quanto você tem em jogo**: total e por plataforma — original
  R$ 52.489,72, promo R$ 38.730,64, economia R$ 13.759,08
  (699 jogos com preço, 49 “verificar”), preços/capas de 15/12/2026.
- Busca por nome (ignora acento), filtro por plataforma e por gênero
  (com contagens), ordenação A–Z/Z–A, plataforma, gênero e
  maior/menor valor (sem preço por último), limpar filtros.
- Cards com capa (lazy loading), preço promo + original riscado +
  desconto + fonte; sem capa ou sem internet, placeholder com a
  inicial do jogo. Funciona offline, exceto as capas.

## Estrutura

- `www/index.html` — tela (CSS/JS inline, sem CDN), tema escuro, mobile-first
- `www/logica.js` — busca/filtro/ordenação/resumo (lógica pura, testável)
- `www/dados.js` — dados embutidos, **gerado** (não edite à mão)
- `scripts/gerar_dados.py` — gera `www/dados.js` a partir de
  `../biblioteca-jogos/jogos.json` (só leitura)
- `tests/` — testes Node (lógica, dados, UI/sintaxe)
- `.github/workflows/build-apk.yml` — build do APK debug no GitHub Actions

## Comandos

```bash
python3 scripts/gerar_dados.py   # regenera www/dados.js
npm test                          # testes (não precisa instalar nada)
npm ci                            # dependências do Capacitor
npx cap add android && npx cap sync android
```

O APK é gerado pelo workflow `Build APK` (push na `main` ou manual)
e fica como artifact `minha-biblioteca-de-jogos-apk`.
`appId`: `com.minhabibliotecajogos.app`.
