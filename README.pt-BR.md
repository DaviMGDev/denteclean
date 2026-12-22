# Template de Site DenteClean

[English](README.md)

Site institucional estático e configurável para clínicas odontológicas, construído com HTML, CSS e JavaScript puro — sem dependências de runtime. O conteúdo inicial modela uma clínica fictícia em **Feira de Santana, BA** (bairro Kalilândia), alinhado a boas práticas de ética e transparência (CFO/CRO-BA) e LGPD, com mapa ilustrativo interativo, modais nativos `<dialog>` acessíveis e formulário demonstrativo com encaminhamento para WhatsApp.

[![Página inicial da DenteClean em largura desktop](screenshots/preview.webp)](screenshots/desktop-full.webp)

## Pré-visualização e Testes

Requer Node.js 18 ou superior. Neste diretório, execute:

```bash
npm run preview
npm test
```

Acesse `http://127.0.0.1:4173`. Servir por HTTP permite que `app.js` carregue `site.config.json` via `fetch`; além disso, todo o conteúdo padrão já vem renderizado no HTML para carregamento imediato e fallback sem JavaScript.

Capturas de página inteira: [desktop (1440 px)](screenshots/desktop-full.webp), [tablet (768 px)](screenshots/tablet-full.webp) e [celular (390 px)](screenshots/mobile-full.webp).

## Personalização

Edite `site.config.json` diretamente ou execute `npm run setup` para atualizar nome da clínica, telefone exibido, link `tel:`, WhatsApp, e-mail, endereço e cidade.

`site.config.json.example` é mantido idêntico a `site.config.json`. **Substitua todos os dados fictícios** (endereço, telefones, WhatsApp, e-mail, equipe, registros CRO-BA/EPAO e coordenadas do mapa) antes de publicar um site real.

Principais seções de `site.config.json`:

- `clinic` — identidade, contatos, horários, `registration` (EPAO e Responsável Técnico CRO), `demoNotice` e redes sociais.
- `clinic.location` — bairro, ponto de referência, estacionamento, coordenadas, link do Google Maps e `landmarks` interativos do mapa esquemático (`#localizacao`).
- `services`, `team`, `stats` — listas dinâmicas renderizadas via APIs seguras do DOM.
- `dialogs` — textos do diálogo de agendamento e modais legais (`privacy-dialog`, `terms-dialog`, `lgpd-dialog`, `a11y-dialog`).
- `ui` — rótulos de botões, mensagens de validação, toasts e texto de confirmação do modo demonstração.
- `images` e `attributes` — substituições por seletor validadas para corresponder a **exatamente 1** elemento do DOM (evitando sobrescritas acidentais).
- `copy` e `attributeText` — mapas opcionais de substituição de textos/atributos (vazios por padrão).

O formulário de contato é apenas front-end: valida os campos de forma acessível (`aria-invalid`, `aria-describedby` e live region única), não envia nem armazena dados e gera um link pronto para envio real pelo WhatsApp.

## Build

```bash
npm run build
```

Valida `site.config.json` e gera o site estático em `dist/` (somente arquivos e imagens usados em produção). Sirva localmente com `npm run preview -- dist`. O arquivo `assets/logo.svg` permanece no repositório como exportação opcional da marca.

## Estrutura

```text
index.html               HTML semântico, SEO, JSON-LD Dentist, mapa SVG e <dialog>
style.css                Folha de estilos consolidada em camada única e tokens WCAG AA
app.js                   Validação/renderização do config, mapa, dialog e form acessível
site.config.json         Conteúdo da clínica (modelo fictício Feira de Santana, BA)
site.config.json.example Cópia inicial do config (verificada nos testes)
scripts/                 Servidor local, build validado, setup CLI e testes Node
assets/images/           Fotografias WebP otimizadas e sem marcas d'água/logos
assets/favicon.svg       Favicon do arco da marca
assets/logo.svg          Exportação opcional da marca completa
design/design.md         Documentação do design system (v1.1)
screenshots/             Capturas desktop, tablet, mobile e hero
PRODUCT.md               Contexto do produto
README.md                README em inglês
LICENSE                  Licença MIT
```

## Licença

[MIT](LICENSE) © 2026 DaviMGDev
