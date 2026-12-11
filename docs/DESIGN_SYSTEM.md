# Design System — Warm Club Editorial ("Bird Style")

ROOKERY pairs vintage ornithological field-guide typography and print textures with crisp chess studio ergonomics.

## Color Themes (`src/styles/tokens.css`)

### Light Mode: `data-theme="light"` ("Field Guide")
- **Page / Linen / Elevated:** `#F6F1E7` / `#EFE8D8` / `#FAF7F0`
- **Primary / Secondary Ink:** `#1D1813` / `#5A5044`
- **Goldfinch Amber (Primary CTA / Active):** `#C47619`
- **Kingfisher Teal (Mastery / Positive):** `#285C4D`
- **Robin Terracotta (Threats / Low Clock):** `#B9422B`

### Dark Mode: `data-theme="dark"` ("Nocturnal Owl")
- **Page / Warm Bark / Elevated:** `#141311` / `#1D1B18` / `#26231F`
- **Bone Ivory / Stone Text:** `#F3ECE0` / `#B7AC9A`
- **Nocturnal Amber / Sage / Warm Rust:** `#E59B38` / `#57A68F` / `#DF6147`
- *Rule:* Strictly avoid purple/violet tints on dark surfaces.

## Switchable Board Palettes (`data-board`)

| ID | Display Name | Light Square | Dark Square | Frame |
| :--- | :--- | :--- | :--- | :--- |
| `walnut` | Woodpecker Walnut | `#ECDCC3` | `#966242` | `#5B3A24` |
| `kingfisher` | Kingfisher Club | `#EEEADF` | `#5E7F69` | `#364B3D` |
| `slate` | Peregrine Slate | `#E4E2DC` | `#5D6973` | `#374048` |
| `cedar` | Kestrel Cedar | `#E2C8A5` | `#7F4F36` | `#4E2D1C` |

## Typography

- **Display / Headings:** `'Fraunces'` (`letter-spacing: -0.02em` to `-0.026em`)
- **UI & Explanations:** `'Plus Jakarta Sans'`
- **Clocks & SAN Notation:** `'JetBrains Mono'` with `font-variant-numeric: tabular-nums`

## Chess Piece Sets (`src/components/ChessPiece.jsx`)

- `rookery` (default): Classic Staunton silhouettes accented with subtle gold/amber plumage crest highlights.
- `staunton`: Traditional clean two-tone club Staunton set.
