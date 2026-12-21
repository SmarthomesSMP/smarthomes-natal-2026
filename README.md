# SMARTHOMES — Experiência Interativa de Natal 2026

Aplicação web estática, bilingue (Português de Portugal / English), responsiva e sem dependências externas. Inclui:
- jogo com estrela arrastável (Pointer Events) e alternativa por toque;
- animação de iluminação, partículas, neve e pequenas casas;
- controlo de idioma e som (efeitos sonoros sintetizados localmente, sem ficheiro musical);
- ecrã preparado para o vídeo oficial, sem vídeo fictício;
- partilha nativa do dispositivo e fallback para WhatsApp/clipboard;
- logótipo e fotografia original fornecidos.

## Pré-visualizar localmente
Abra `index.html` num browser moderno. Para um teste local mais fiável:
`python3 -m http.server 8000` e visite `http://localhost:8000`.

## Publicar num link
Carregue **todo o conteúdo da pasta** `smarthomes-natal-2026` para Netlify, Cloudflare Pages, GitHub Pages ou alojamento web estático. O ficheiro de entrada é `index.html`. Não é necessário backend, conta de visitante ou instalação.

## Adicionar o vídeo oficial
1. Coloque o MP4 final (25–30 segundos, com direitos/licenças assegurados) em `assets/video-natal.mp4`.
2. Em `app.js`, procure o bloco `Official video integration` e retire os comentários `/*` e `*/` em redor das quatro linhas de integração.
3. Teste reprodução em iPhone e Android. Recomenda-se MP4 H.264/AAC e ficheiro otimizado para web.

A fotografia `assets/equipa-original.webp` é usada apenas como imagem original no espaço reservado; não foi transformada nem animada.

## Música e direitos
Não está incluída música. Os efeitos sonoros são gerados no browser após ativação do controlo de som. Se adicionar música, use uma faixa com licença comercial que cubra publicação e partilha online e configure-a após interação do utilizador.

## Personalização
- Logótipo: substituir `assets/logo.webp` mantendo o nome.
- Fotografia: substituir `assets/equipa-original.webp` se necessário.
- Textos: editar os elementos bilingues em `index.html` (data-pt / data-en).
- Cores e estilo: variáveis CSS no início de `index.html`.

## Nota de produção
O projeto está funcional como experiência interativa. O vídeo oficial e eventual música licenciada são os únicos elementos deliberadamente deixados por fornecer, conforme solicitado. Antes de uma campanha pública, testar o URL final, a partilha social e o comportamento em vários dispositivos.


## Publicar na Vercel (configuração incluída)

O projeto já inclui `vercel.json` e está preparado para alojamento estático na Vercel.

### Pela interface web
1. Extraia o ZIP para uma pasta no seu computador.
2. Entre em https://vercel.com/ e crie um projeto **New Project**.
3. Importe o repositório Git que contém estes ficheiros (recomendado), ou use a Vercel CLI.
4. Em **Framework Preset**, escolha **Other**.
5. Não configure comando de build. O ficheiro `index.html` está na raiz do projeto.
6. Publique com **Deploy**. A Vercel atribui um endereço `*.vercel.app`.

### Pela linha de comandos
Com Node.js instalado:
```bash
npm i -g vercel
cd smarthomes-natal-2026
vercel
```
Siga as perguntas da CLI. Para publicar em produção:
```bash
vercel --prod
```

Depois da publicação, teste o endereço público num iPhone e Android. Para domínio próprio, associe-o em **Project → Settings → Domains** na Vercel.

Não é necessário instalar dependências nem executar um build. Mantenha `index.html`, `app.js`, `vercel.json` e a pasta `assets` juntos na raiz do projeto.


## Correções da versão bilingue e do logótipo
- Inglês: endereço `?lang=en`.
- Português: endereço `?lang=pt` (idioma inicial).
- Cada página mostra apenas o idioma selecionado.
- O botão de idioma alterna e atualiza o endereço.
- A partilha utiliza o endereço do idioma atualmente selecionado.
- O logótipo está incluído na raiz (`logo.webp`) e em `assets/logo.webp`, com fallback entre caminhos.

**Ao atualizar o GitHub:** substitua `index.html` e `app.js`, carregue também `logo.webp` na raiz do repositório e mantenha a pasta `assets` completa.
