// Arte original do Gato Pistola. Cada expressão é desenhada por cima da mesma cabeça.
const CABECA = `<path d="M52 96 L38 30 Q38 10 56 18 L112 52 Q150 42 188 52 L212 38 L222 54 L236 24 Q260 8 262 28 L248 96 Q286 130 279 178 Q270 264 150 264 Q30 264 21 178 Q14 130 52 96Z" fill="#fff" stroke="#fff" stroke-width="28" stroke-linejoin="round" />
<path d="M52 96 L38 30 Q38 10 56 18 L112 52 Q150 42 188 52 L212 38 L222 54 L236 24 Q260 8 262 28 L248 96 Q286 130 279 178 Q270 264 150 264 Q30 264 21 178 Q14 130 52 96Z" fill="#FF8A1F" stroke="#140A3A" stroke-width="10" stroke-linejoin="round" />
<path d="M58 40 L66 82 L94 60Z M244 42 L236 82 L212 66Z" fill="#FF9DB0" />
<path d="M150 50 L150 78 M126 54 L132 76 M174 54 L168 76 M28 166 L50 170 M32 194 L52 192 M272 166 L250 170 M268 194 L248 192" fill="none" stroke="#C94B00" stroke-width="10" stroke-linecap="round" />
<ellipse cx="150" cy="202" rx="84" ry="52" fill="#FFE3BD" />
<path d="M40 210 L-8 200 M44 228 L0 240 M260 210 L308 200 M256 228 L300 240" fill="none" stroke="#140A3A" stroke-width="6" stroke-linecap="round" />`;

const ROSTOS = {
  briga: `<g stroke="#140A3A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<circle cx="97" cy="124" r="29" fill="#fff" /><circle cx="203" cy="124" r="29" fill="#fff" />
<path d="M60 88 L134 118 L126 92 L70 72Z M240 88 L166 118 L174 92 L230 72Z" fill="#140A3A" />
<path d="M74 178 Q80 158 112 164 Q150 172 188 164 Q220 158 226 178 Q232 250 150 252 Q68 250 74 178Z" fill="#8E0B2B" />
<path d="M104 238 Q112 208 150 210 Q188 208 196 238 Q176 250 150 250 Q124 250 104 238Z" fill="#FF5D7A" />
<path d="M88 167 L98 200 L114 166Z M212 167 L202 200 L186 166Z M112 243 L120 222 L130 248Z M188 243 L180 222 L170 248Z" fill="#fff" stroke-width="5" />
</g>
<circle cx="107" cy="128" r="8" fill="#140A3A" /><circle cx="193" cy="128" r="8" fill="#140A3A" />
<path d="M138 146 H162 L150 160Z" fill="#FF5D7A" stroke="#140A3A" stroke-width="5" stroke-linejoin="round" />
<path d="M226 62 Q242 62 242 46 M254 46 Q254 62 270 62 M226 74 Q242 74 242 90 M254 90 Q254 74 270 74" transform="translate(20 -26)" fill="none" stroke="#FF2B3D" stroke-width="10" stroke-linecap="round" />`,
  revoltado: `<g stroke="#140A3A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M66 122 L130 122 Q128 156 98 156 Q68 156 66 122Z M170 122 L234 122 Q232 156 202 156 Q172 156 170 122Z" fill="#fff" />
<path d="M58 106 H136 V122 H58Z M164 106 H242 V122 H164Z" fill="#140A3A" />
<path d="M92 226 Q150 176 208 226" fill="none" stroke-width="11" />
<path d="M182 205 L190 236 L204 220Z" fill="#fff" stroke-width="5" />
</g>
<circle cx="114" cy="134" r="11" fill="#140A3A" /><circle cx="218" cy="134" r="11" fill="#140A3A" />
<path d="M138 164 H162 L150 178Z" fill="#FF5D7A" stroke="#140A3A" stroke-width="5" stroke-linejoin="round" />`,
  surtado: `<g stroke="#140A3A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<circle cx="95" cy="124" r="42" fill="#fff" /><circle cx="204" cy="120" r="33" fill="#fff" />
<path d="M82 212 L100 196 L118 214 L136 196 L154 214 L172 196 L190 214 L212 196 L216 226 L196 242 L176 228 L156 242 L136 228 L116 242 L88 234Z" fill="#fff" />
</g>
<circle cx="88" cy="130" r="6" fill="#140A3A" /><circle cx="212" cy="112" r="5" fill="#140A3A" />
<path d="M60 108 L72 114 M64 146 L74 140 M126 104 L116 110 M232 134 L222 130 M180 134 L188 130" stroke="#FF2B3D" stroke-width="4" stroke-linecap="round" />
<path d="M138 166 H162 L150 180Z" fill="#FF5D7A" stroke="#140A3A" stroke-width="5" stroke-linejoin="round" />`,
  chorao: `<path d="M76 146 H116 V250 Q96 268 70 252Z M224 146 H184 V250 Q204 268 230 252Z" fill="#5CD0FF" stroke="#140A3A" stroke-width="6" stroke-linejoin="round" />
<circle cx="96" cy="130" r="33" fill="#140A3A" /><circle cx="204" cy="130" r="33" fill="#140A3A" />
<path d="M72 144 Q96 166 120 144 Q112 160 96 160 Q80 160 72 144Z M180 144 Q204 166 228 144 Q220 160 204 160 Q188 160 180 144Z" fill="#5CD0FF" />
<circle cx="85" cy="117" r="11" fill="#fff" /><circle cx="193" cy="117" r="11" fill="#fff" /><circle cx="108" cy="136" r="6" fill="#fff" /><circle cx="216" cy="136" r="6" fill="#fff" />
<g stroke="#140A3A" stroke-linejoin="round" stroke-linecap="round" fill="none">
<path d="M60 96 L112 78 M240 96 L188 78" stroke-width="12" />
<path d="M124 226 Q130 200 150 200 Q170 200 176 226 Q163 216 150 226 Q137 216 124 226Z" fill="#8E0B2B" stroke-width="7" />
<path d="M138 172 H162 L150 186Z" fill="#FF5D7A" stroke-width="5" />
</g>`,
  risada: `<g stroke="#140A3A" stroke-linejoin="round" stroke-linecap="round" fill="none">
<path d="M68 104 L122 128 L70 148 M232 104 L178 128 L230 148" stroke-width="13" />
<path d="M76 178 Q150 160 224 178 Q216 252 150 252 Q84 252 76 178Z" fill="#8E0B2B" stroke-width="7" />
<path d="M112 242 Q118 214 150 214 Q182 214 188 242 Q170 250 150 250 Q130 250 112 242Z" fill="#FF5D7A" stroke-width="6" />
<path d="M88 176 L100 200 L114 171Z M212 176 L200 200 L186 171Z" fill="#fff" stroke-width="5" />
<path d="M44 136 Q20 156 32 168 Q46 176 54 160Z M256 136 Q280 156 268 168 Q254 176 246 160Z" fill="#5CD0FF" stroke-width="5" />
<path d="M138 146 H162 L150 160Z" fill="#FF5D7A" stroke-width="5" />
</g>`,
  babao: `<g stroke="#140A3A" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<circle cx="97" cy="126" r="33" fill="#fff" /><circle cx="203" cy="126" r="33" fill="#fff" />
<path d="M166 214 Q164 258 176 276 Q190 288 200 272 Q206 250 196 208Z" fill="#5CD0FF" stroke-width="6" />
<path d="M92 196 Q150 224 208 196 Q206 232 150 236 Q96 232 92 196Z" fill="#8E0B2B" />
<path d="M112 214 Q134 206 156 216 L154 252 Q134 270 116 250Z" fill="#FF5D7A" />
</g>
<circle cx="104" cy="108" r="13" fill="#140A3A" /><circle cx="196" cy="108" r="13" fill="#140A3A" />
<circle cx="108" cy="104" r="4" fill="#fff" /><circle cx="200" cy="104" r="4" fill="#fff" />
<path d="M138 168 H162 L150 182Z" fill="#FF5D7A" stroke="#140A3A" stroke-width="5" stroke-linejoin="round" />`,
};

export type Humor = keyof typeof ROSTOS;

export const gatoXml = (humor: Humor) =>
  `<svg viewBox="-16 -16 332 316" xmlns="http://www.w3.org/2000/svg">${CABECA}${ROSTOS[humor]}</svg>`;
