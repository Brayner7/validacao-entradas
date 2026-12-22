# RASTAG: prompts de imagem para a landing page

Criado a 22/12/2026. Fotografias de pessoas em situações reais de eventos em Angola, para as secções da landing (`index.html`).

## Como usar

- Os prompts estão em inglês, porque os geradores (Higgsfield, Krea, Midjourney, Firefly) respondem melhor assim.
- Juntar sempre o **bloco de estilo** e o **prompt negativo** ao prompt da cena.
- Os ecrãs dos telemóveis e portáteis saem **virados para fora ou em verde liso**, para depois pormos lá as capturas reais da app (`materiais/capturas/v3/`). Imagem gerada nunca deve inventar o ecrã da app.
- Sem logótipos nem texto na imagem: a marca entra depois, por cima.
- Gerar 4 variações de cada e escolher a que tiver mãos, rostos e telemóveis sem defeitos.

## Bloco de estilo (juntar a todos)

```
Candid documentary event photography in Luanda, Angola. Real Black Angolan people, natural skin texture, real expressions, nobody looking at the camera. Shot on a full-frame camera, 35mm lens, f/2, available light. Evening event atmosphere: warm practical lights mixed with soft violet ambient light (#6C4BFF) in the background, deep dark tones, subtle film grain. Elegant but real, not staged, not stock-photo. No text, no logos, no watermarks.
```

## Prompt negativo

```
stock photo look, posed smiles, people looking at camera, plastic skin, airbrushed, extra fingers, deformed hands, distorted phone, readable text, fake app interface, logos, brand names, watermark, oversaturated, neon cyberpunk, cartoon, 3D render, white studio background
```

---

## 1. Herói: a porta do evento (16:9, 1920x1080)

Secção: "Quem entra, quando entra e..."

```
Wide shot of the entrance of an elegant evening gala in Luanda. A young Angolan hostess in a black tailored suit holds a smartphone up and scans the QR code on a guest's phone. The guest, a well-dressed Angolan man in a dark suit, holds his phone out, relaxed. Behind them, a short queue of guests in evening wear, a red carpet, soft violet uplighting on the walls, warm bulbs. The hostess's phone screen faces away from the camera. Shallow depth of field, focus on the moment of the scan.
```

## 2. "A porta é o primeiro momento do seu evento" (4:5, 1080x1350)

```
Close-up from behind the shoulder of an Angolan protocol officer at an event door, smiling and welcoming an elegant Angolan woman in a traditional-inspired evening dress with samakaka print details. Her invitation is on her phone. Warm, welcoming moment, violet light in the blurred background, golden rim light on faces.
```

## 3. "Aponta, lê" (scan de perto, 1:1, 1080x1080)

```
Tight close-up of two hands: one holding a smartphone showing a QR code, the other holding a phone camera pointed at it. Event entrance blurred behind, bokeh of warm and violet lights. Both phone screens are plain flat green (#00FF00) for later replacement. Natural hands, realistic nails, crisp focus on the phones.
```

## 4. "Quem está na porta sabe..." (níveis de protocolo, 16:9)

```
Two Angolan event staff members at a check-in point. One reads instructions on his phone and gestures politely to a guest, guiding them toward an inner room. Wearing dark suits and discreet earpieces. A rope barrier and a doorway with soft violet light beyond. The staff member's phone screen faces him, not the camera.
```

## 5. "O VIP chega. A coordenação..." (aviso no telemóvel, 4:5)

```
An Angolan event coordinator, a woman in her thirties in an elegant dark blazer, stands backstage at a conference and glances at a notification on her phone, then looks toward the entrance with a calm, ready expression. In the blurred background, a senior Angolan official in a suit is arriving with an aide. Golden accent light (#F3C46B) on the coordinator, violet ambient light behind. Phone screen not visible.
```

## 6. "O evento em directo" (painel da coordenação, 16:9)

```
Two Angolan event coordinators in a dim control area beside a ballroom, looking at a laptop together, one pointing at the screen with a satisfied look. Laptop screen faces them, seen from the side and not readable. Through an open door, the busy gala room with round tables and warm lights. Violet glow from the laptop screen on their faces.
```

## 7. "Acabou o evento" (relatório, 16:9)

```
After the event: an Angolan organiser sits at an empty gala table with flowers and napkins left behind, chairs pushed back, reviewing something on a tablet with a relaxed, satisfied smile. A colleague brings two coffees. Late-night calm, warm dim lights, soft violet tones in the empty room. Tablet screen not visible.
```

## 8. "A rede falhou?" (sem rede, 4:5)

```
An event entrance in an outdoor venue on the outskirts of Luanda at dusk, under a large white marquee tent. An Angolan staff member keeps scanning guests' phones calmly while other guests hold their phones up looking for signal. String lights, red earth ground, violet and orange sky. Real, unhurried atmosphere.
```

---

## 9. "Eventos onde a entrada conta" (cinco cartões, 4:5 cada)

**Instituições**
```
Formal institutional ceremony in Luanda: Angolan officials in dark suits entering a hall with national-style protocol, a protocol officer checking a guest's phone at the door, flags blurred in the background, solemn warm lighting with subtle violet tones.
```

**Empresas**
```
Corporate year-end party of an Angolan company: colleagues in smart-casual evening wear arriving and laughing in a hotel lobby, one showing her phone to a hostess at a check-in table. Warm, joyful, natural.
```

**Conferências**
```
Morning business conference in a Luanda hotel: a line of Angolan professionals with lanyards moving quickly through a check-in point, staff scanning phones, a stage screen glowing violet in the background. Busy but organised.
```

**Organizadores**
```
An Angolan event organiser with a headset, walking fast through a venue being set up, checking her phone, technicians and decorators working around her. Energetic, behind-the-scenes, real.
```

**Casamentos**
```
Entrance of an Angolan wedding reception in the evening: guests in colourful elegant outfits, some with traditional fabric details, being greeted at a flower-decorated door by a hostess who scans their invitation on the phone. Joyful, warm golden light with soft violet accents.
```

## 10. Fecho: "Experimente no seu próximo evento" (21:9, 2560x1100, para fundo)

```
Wide cinematic shot of a full, happy gala ballroom in Luanda seen from the entrance, guests mingling, round tables, warm chandeliers, violet uplighting on the walls. The left third of the frame is darker and calm, leaving space for text. Slight motion blur on people walking.
```

---

## Notas

- Para todas as imagens a mesma pessoa na porta (hospedeira), gerar primeiro o herói e usá-lo como referência de personagem nas cenas 3, 4 e 8, para parecer o mesmo evento.
- Exportar em JPG com qualidade 80 para `assets/`, com nomes `foto-heroi.jpg`, `foto-porta.jpg`, etc.
- Se alguma imagem parecer demasiado perfeita, juntar ao prompt: `slightly imperfect framing, natural mid-moment candid shot`.
