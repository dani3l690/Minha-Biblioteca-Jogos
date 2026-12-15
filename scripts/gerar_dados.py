#!/usr/bin/env python3
"""Gera www/dados.js a partir de ../biblioteca-jogos/jogos.json (só leitura).

Uso:
    python3 scripts/gerar_dados.py
    python3 scripts/gerar_dados.py --entrada /caminho/jogos.json --saida www/dados.js

Mantém apenas os campos que o app usa. Não altera o jogos.json de origem.
"""
import argparse
import json
import pathlib
import sys

CAMPOS = [
    "nome",
    "plataforma",
    "genero",
    "preco_original_brl",
    "preco_promo_brl",
    "preco_status",
    "preco_fonte",
    "capa_url",
    "capa_fonte",
    "nota",
]

RAIZ = pathlib.Path(__file__).resolve().parent.parent


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--entrada",
        type=pathlib.Path,
        default=RAIZ.parent / "biblioteca-jogos" / "jogos.json",
        help="jogos.json de origem (padrão: ../biblioteca-jogos/jogos.json)",
    )
    ap.add_argument(
        "--saida",
        type=pathlib.Path,
        default=RAIZ / "www" / "dados.js",
        help="arquivo gerado (padrão: www/dados.js)",
    )
    args = ap.parse_args()

    if not args.entrada.exists():
        print(f"ERRO: entrada não encontrada: {args.entrada}", file=sys.stderr)
        return 1

    origem = json.loads(args.entrada.read_text(encoding="utf-8"))
    jogos_origem = origem.get("jogos", []) if isinstance(origem, dict) else origem
    if not isinstance(jogos_origem, list) or not jogos_origem:
        print("ERRO: nenhum jogo na entrada.", file=sys.stderr)
        return 1

    jogos = []
    for j in jogos_origem:
        item = {campo: j.get(campo) for campo in CAMPOS}
        if item["nota"] is None:
            del item["nota"]  # nota é opcional
        if not item["nome"] or not item["plataforma"]:
            print(f"ERRO: jogo sem nome/plataforma: {j!r}", file=sys.stderr)
            return 1
        jogos.append(item)

    dados = {
        "atualizado_em": origem.get("atualizado_em") if isinstance(origem, dict) else None,
        "precos_nota": origem.get("precos_nota") if isinstance(origem, dict) else None,
        "capas_nota": origem.get("capas_nota") if isinstance(origem, dict) else None,
        "auditoria_nota": origem.get("auditoria_nota") if isinstance(origem, dict) else None,
        "jogos": jogos,
    }

    args.saida.parent.mkdir(parents=True, exist_ok=True)
    corpo = json.dumps(dados, ensure_ascii=False, separators=(",", ":"))
    args.saida.write_text(
        "/* GERADO por scripts/gerar_dados.py a partir de biblioteca-jogos/jogos.json — não edite à mão. */\n"
        "'use strict';\n"
        f"const BIBLIOTECA_DADOS = {corpo};\n"
        "if (typeof module !== 'undefined' && module.exports) { module.exports = BIBLIOTECA_DADOS; }\n",
        encoding="utf-8",
    )

    com_preco = sum(1 for j in jogos if j["preco_promo_brl"] is not None)
    com_capa = sum(1 for j in jogos if j["capa_url"])
    total_original = sum(j["preco_original_brl"] or 0 for j in jogos)
    total_promo = sum(j["preco_promo_brl"] or 0 for j in jogos)
    print(f"OK: {args.saida}")
    print(f"  jogos: {len(jogos)} | com preço: {com_preco} | com capa: {com_capa}")
    print(f"  total original: R$ {total_original:,.2f} | total promo: R$ {total_promo:,.2f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
