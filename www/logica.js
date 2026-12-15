'use strict';
/* Minha Biblioteca de Jogos — lógica pura (busca/filtro/ordenação/resumo),
   testável em Node sem navegador. Sem dependências. */
(function (root) {
  const ORDENACOES = [
    'az', 'za', 'plataforma', 'genero', 'maior-valor', 'menor-valor',
  ];

  function normalizarTexto(texto) {
    return String(texto == null ? '' : texto)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function temPreco(jogo) {
    return jogo != null && jogo.preco_promo_brl != null &&
      Number.isFinite(Number(jogo.preco_promo_brl));
  }

  function compararNome(a, b) {
    return String(a.nome).localeCompare(String(b.nome), 'pt-BR', {
      sensitivity: 'base', numeric: true,
    });
  }

  /* filtros: { busca, plataforma, genero } — ''/null/'todas'/'todos' = sem filtro. */
  function filtrarJogos(jogos, filtros) {
    const f = filtros || {};
    const busca = normalizarTexto(f.busca);
    const plataforma = f.plataforma && f.plataforma !== 'todas' ? f.plataforma : '';
    const genero = f.genero && f.genero !== 'todos' ? f.genero : '';
    return (jogos || []).filter(function (j) {
      if (plataforma && j.plataforma !== plataforma) return false;
      if (genero && j.genero !== genero) return false;
      if (busca && normalizarTexto(j.nome).indexOf(busca) === -1) return false;
      return true;
    });
  }

  /* Não altera o array original. Sem preço sempre por último nas ordenações por valor. */
  function ordenarJogos(jogos, criterio) {
    const lista = (jogos || []).slice();
    const c = ORDENACOES.indexOf(criterio) >= 0 ? criterio : 'az';
    lista.sort(function (a, b) {
      if (c === 'za') return compararNome(b, a);
      if (c === 'plataforma') {
        const p = String(a.plataforma).localeCompare(String(b.plataforma), 'pt-BR');
        return p !== 0 ? p : compararNome(a, b);
      }
      if (c === 'genero') {
        const g = String(a.genero || '').localeCompare(String(b.genero || ''), 'pt-BR');
        return g !== 0 ? g : compararNome(a, b);
      }
      if (c === 'maior-valor' || c === 'menor-valor') {
        const pa = temPreco(a);
        const pb = temPreco(b);
        if (pa && !pb) return -1;
        if (!pa && pb) return 1;
        if (pa && pb) {
          const diff = c === 'maior-valor'
            ? Number(b.preco_promo_brl) - Number(a.preco_promo_brl)
            : Number(a.preco_promo_brl) - Number(b.preco_promo_brl);
          if (diff !== 0) return diff;
        }
        return compararNome(a, b);
      }
      return compararNome(a, b); // az
    });
    return lista;
  }

  /* [{ valor, total }] ordenado por total desc, depois nome. */
  function contarPor(jogos, campo) {
    const mapa = new Map();
    (jogos || []).forEach(function (j) {
      const valor = j[campo];
      if (valor == null || valor === '') return;
      mapa.set(valor, (mapa.get(valor) || 0) + 1);
    });
    return Array.from(mapa.entries())
      .map(function (e) { return { valor: e[0], total: e[1] }; })
      .sort(function (a, b) {
        return b.total - a.total ||
          String(a.valor).localeCompare(String(b.valor), 'pt-BR');
      });
  }

  function arredondar(valor) {
    return Math.round((Number(valor) || 0) * 100) / 100;
  }

  function resumirGrupo(jogos) {
    let original = 0;
    let promo = 0;
    let comPreco = 0;
    (jogos || []).forEach(function (j) {
      if (!temPreco(j)) return;
      comPreco += 1;
      promo += Number(j.preco_promo_brl) || 0;
      original += Number(j.preco_original_brl != null
        ? j.preco_original_brl : j.preco_promo_brl) || 0;
    });
    original = arredondar(original);
    promo = arredondar(promo);
    return {
      jogos: (jogos || []).length,
      comPreco: comPreco,
      semPreco: (jogos || []).length - comPreco,
      original: original,
      promo: promo,
      economia: arredondar(original - promo),
    };
  }

  /* { total, plataformas: [{ plataforma, ...resumo }] } — plataformas por nº de jogos desc. */
  function resumir(jogos) {
    const porPlataforma = new Map();
    (jogos || []).forEach(function (j) {
      if (!porPlataforma.has(j.plataforma)) porPlataforma.set(j.plataforma, []);
      porPlataforma.get(j.plataforma).push(j);
    });
    const plataformas = Array.from(porPlataforma.entries())
      .map(function (e) {
        return Object.assign({ plataforma: e[0] }, resumirGrupo(e[1]));
      })
      .sort(function (a, b) {
        return b.jogos - a.jogos ||
          a.plataforma.localeCompare(b.plataforma, 'pt-BR');
      });
    return { total: resumirGrupo(jogos), plataformas: plataformas };
  }

  function formatarBRL(valor) {
    if (valor == null || !Number.isFinite(Number(valor))) return 'verificar';
    return Number(valor).toLocaleString('pt-BR', {
      style: 'currency', currency: 'BRL',
    });
  }

  const api = {
    ORDENACOES: ORDENACOES,
    normalizarTexto: normalizarTexto,
    temPreco: temPreco,
    filtrarJogos: filtrarJogos,
    ordenarJogos: ordenarJogos,
    contarPor: contarPor,
    resumir: resumir,
    resumirGrupo: resumirGrupo,
    formatarBRL: formatarBRL,
  };
  root.BibliotecaLogica = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
