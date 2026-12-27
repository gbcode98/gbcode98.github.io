{
  const raiz = document.documentElement;
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- idioma
  const titulos = { "pt-BR": "Gabriel Carlos | Engenheiro de Dados", en: "Gabriel Carlos | Data Engineer" };
  const imagens = [...document.querySelectorAll("img[data-en]")].map((img) => ({ img, "pt-BR": img.alt, en: img.dataset.en }));
  const aplicarIdioma = () => {
    document.title = titulos[raiz.lang];
    for (const i of imagens) i.img.alt = i[raiz.lang];
  };
  aplicarIdioma();

  // ---------- cargo digitado
  const papeis = {
    "pt-BR": ["Engenheiro de Dados Sênior", "Python, SQL e PostgreSQL", "Streaming e lakehouse", "Machine learning"],
    en: ["Senior Data Engineer", "Python, SQL and PostgreSQL", "Streaming and lakehouses", "Machine learning"],
  };
  const alvo = document.getElementById("papel");
  let espera;
  const digitar = () => {
    clearTimeout(espera);
    const lista = papeis[raiz.lang];
    alvo.textContent = lista[0];
    if (semMovimento.matches) return;
    let n = 0, letras = lista[0].length, apagando = true;
    const passo = () => {
      letras += apagando ? -1 : 1;
      alvo.textContent = lista[n].slice(0, letras);
      let pausa = apagando ? 35 : 70;
      if (apagando && letras === 0) { apagando = false; n = (n + 1) % lista.length; pausa = 300; }
      else if (!apagando && letras === lista[n].length) { apagando = true; pausa = 2600; }
      espera = setTimeout(passo, pausa);
    };
    espera = setTimeout(passo, 2600);
  };
  digitar();

  document.getElementById("idioma").addEventListener("click", () => {
    raiz.lang = raiz.lang === "en" ? "pt-BR" : "en";
    try { localStorage.setItem("idioma", raiz.lang); } catch { /* só não lembra a escolha */ }
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) { url.searchParams.delete("lang"); history.replaceState(null, "", url); }
    aplicarIdioma();
    digitar();
  });

  // ---------- partículas da abertura
  const tela = document.getElementById("particulas");
  const ctx = tela.getContext("2d");
  const LIGACAO = 130;
  let largura = 0, altura = 0, pontos = [], mouse = null, quadro = 0, visivel = true;

  const desenhar = () => {
    ctx.clearRect(0, 0, largura, altura);
    for (let i = 0; i < pontos.length; i++) {
      const a = pontos[i];
      for (let j = i + 1; j < pontos.length; j++) {
        const b = pontos[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LIGACAO) {
          ctx.strokeStyle = `rgba(167,139,250,${0.32 * (1 - d / LIGACAO)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = a.cor;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.fill();
    }
  };
  const mover = () => {
    for (const p of pontos) {
      p.x += p.vx; p.y += p.vy;
      if (mouse) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) || 1;
        if (d < 110) { p.x += (dx / d) * 2; p.y += (dy / d) * 2; }
      }
      if (p.x < 0) p.x = largura; else if (p.x > largura) p.x = 0;
      if (p.y < 0) p.y = altura; else if (p.y > altura) p.y = 0;
    }
    desenhar();
    quadro = requestAnimationFrame(mover);
  };
  const ligar = () => {
    cancelAnimationFrame(quadro);
    if (semMovimento.matches || !visivel) desenhar(); else quadro = requestAnimationFrame(mover);
  };
  const medir = () => {
    const caixa = tela.getBoundingClientRect(), escala = Math.min(devicePixelRatio || 1, 2);
    if (caixa.width === largura && caixa.height === altura) return;
    largura = caixa.width; altura = caixa.height;
    tela.width = largura * escala; tela.height = altura * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    const n = Math.min(110, Math.round((largura * altura) / 9500));
    pontos = Array.from({ length: n }, () => ({
      x: Math.random() * largura, y: Math.random() * altura,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      r: 1 + Math.random() * 1.6, cor: Math.random() < 0.2 ? "#22d3ee" : "#a78bfa",
    }));
    ligar();
  };
  new ResizeObserver(medir).observe(tela);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }).observe(tela);
  semMovimento.addEventListener("change", () => { ligar(); digitar(); });
  const abertura = tela.parentElement;
  abertura.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const c = tela.getBoundingClientRect();
    mouse = { x: e.clientX - c.left, y: e.clientY - c.top };
  });
  abertura.addEventListener("pointerleave", () => { mouse = null; });
}
