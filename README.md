# FURIUS BARCOS — Flagship Forma 3D CAD + WebGL & E-Commerce

Plataforma digital imersiva e e-commerce direto de fábrica da **Barcos Fúrius (Goiânia - GO)**, integrando modelagem sólida B-Rep real gerada com **[Forma (`forma-3d`)](https://github.com/wrong-nebula/forma)**, **Raio-X estrutural de solda TIG**, abertura interativa de tampas em 3D, simulador hidrodinâmico de aceleração e loja oficial com a frota autêntica (**Falcus Z-570**, **Brabus 600**, **Makinus 630**, **V8 Apex 710** e **GT-R 750**) e motores **Mercury Marine (Pro XS & Racing)**.

## Destaques Técnicos

- **Engenharia CAD B-Rep Real com Forma (`forma/` + `forma-3d`):**
  - 7 modelos 3D 100% estanques (`WT=ok NM=0 B=0`) exportados em `.glb` (`public/models/`) e plantas ortográficas técnicas `.svg` (`public/blueprints/`).
  - **Tampas Individuais Interativas (`group("hatches")`):** 07 tampas chanfradas com canaletas anti-vibração, puxadores embutidos *slam-latch* Perko e dobradiças em inox, com botão ao vivo **`Abrir Tampas 3D`** para inspecionar os paióis e viveiros aerados.
  - **Furos e Bases Usinadas dos Bancos (`group("seat_bases")`):** Flanges inox de 6 parafusos com furo central de `3/4"` perfurando o convés na proa, cockpit e popa, além de bancos concha esportivos com furos passantes de ventilação/cinto.
  - **Sistema Avançado de Pisos Náuticos EVA 8mm CNC (`eva_bow`, `eva_cockpit`, `eva_stern` & `eva_wrapped`):** Seleção modular por superfícies (**Só Proa**, **Só Cockpit**, **Só Popa**, **Ambos** ou **Todas**) ou **Envelopado Total 90°** (revestindo todo o barco, paredes internas, cantoneiras contínuas de 90° parede com piso e corrimões/bordas), com **10 combinações bicolores** + seletor bicolor livre e **5 layouts de linhas CNC** (*Tábuas Teak*, *Espinha de Peixe Chevron*, *Diamante Pro*, *Hexagonal CNC* e *Painéis Modulares Furius*) com mapa de relevo 3D.
  - **Conjunto Mercury Racing Refinado (`mercury-engine.glb` + `mercury-prop.glb`):** Jack Plate billet vazado, pistões duplos de trim hidráulico, mangueira corrugada de rigging, capô V8/V10 com aletas laterais, alívios de escape, rabeta torpedo *Sport Master* com captação baixa de água e hélice de 4 pás em inox girando a 60 FPS.
- **Modo Raio-X Solda TIG:** Transparência técnica revelando longarinas contínuas, cavernamento transversal e tanque central de alumínio com quebra-ondas.
- **Paleta Oficial Furius & Violeta:** Preto Puro Original (`#000000`), Roxo Imperial Furius (`#4A0C6B` extraído de `furius.com.br`), Cinza Chumbo/Prata (`#2A2A2A` / `#CCCCCC`), Branco Puro (`#FFFFFF`) e Destaque Violeta Elétrico (`#7C3AED` / `#8B5CF6` / `#A855F7`), acompanhados de tipografia cinética (`SplitKineticHeading`, `ScrambleText`, `VelocityScrollRibbon`, `TacticalCursor`).

## Comandos Principais

```bash
npm install
npm run build:3d   # Recompila todos os modelos .forma -> .glb e .svg
npm run dev        # Inicia o servidor local Vite
npm run build      # Gera o bundle otimizado de produção
```
