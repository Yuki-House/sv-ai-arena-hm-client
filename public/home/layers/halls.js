HomeUI.stage.insertAdjacentHTML("beforeend", String.raw`
<section class="battle-hall" aria-label="对战">
  <h2><svg viewBox="0 0 87 71" aria-hidden="true"><use href="#ic-battleoff"/></svg>对战</h2>
  <button class="card-option" id="randomMatch" type="button">
    <img alt="" draggable="false" referrerpolicy="no-referrer">
    <svg class="card-art" viewBox="0 0 552 738" aria-hidden="true">
      <image href="./assets/cards/ui_card_base_collection_frame.webp" x="-42" y="-34" width="636" height="806"/>
      <use href="#ic-battleoff" x="243" y="510" width="66" height="54"/>
      <use href="#card-divider"/>
    </svg>
    <span>随机对战</span>
  </button>
</section>
<section id="decks" aria-label="编辑牌组" hidden></section>
<section id="catalogue" role="dialog" aria-modal="true" aria-label="卡牌一览" hidden></section>
<section class="card-hall" aria-label="卡牌">
  <h2><svg viewBox="0 0 94 70" aria-hidden="true"><use href="#ic-cardsoff"/></svg>卡牌</h2>
  <svg width="0" height="0" aria-hidden="true">
    <defs>
      <linearGradient id="cardFade"><stop stop-color="#ffe3a1" stop-opacity="0"/><stop offset=".5" stop-color="#ffe3a1"/><stop offset="1" stop-color="#ffe3a1" stop-opacity="0"/></linearGradient>

      <g id="card-divider">
        <rect x="105" y="638" width="342" height="2" fill="url(#cardFade)"/>
        <path d="M257 639Q271 640 276 648Q281 640 295 639L276 644Z" fill="#ead39c"/>
      </g>
      <g id="tiles" fill="none" stroke="currentColor" stroke-width="2.5">
        <rect x="-13" y="-21" width="26" height="42" rx="2"/>
        <path d="M-10-15l3-3M10-15l-3-3M-10 15l3 3M10 15l-3 3M0-15V15M-10 0H10" stroke-width="1.5"/>
        <g stroke="none" fill="currentColor">
          <circle r="2.1"/><circle cy="-10" r="2"/><circle cy="10" r="2"/><circle cx="-8" r="2"/><circle cx="8" r="2"/>
          <path d="M0-8L3-4L0-2L-3-4ZM0 8L3 4L0 2L-3 4ZM-5-8L-3-6L-5-3L-7-6ZM5-8L7-6L5-3L3-6ZM-5 8L-3 6L-5 3L-7 6ZM5 8L7 6L5 3L3 6Z"/>
        </g>
      </g>
    </defs>
  </svg>
  <div class="card-options">
    <button type="button" class="card-option" id="openCatalogue" aria-haspopup="dialog">
      <svg class="card-art" viewBox="0 0 552 738" aria-hidden="true">
        <g transform="translate(-42 -34) scale(1.06)">
          <image href="./assets/cards/ui_card_base_card_bg.webp" x="0" y="0" width="600" height="760"/>
          <image href="./assets/cards/ui_card_base_card_effect_frame.webp" x="0" y="0" width="600" height="760"/>
          <image href="./assets/cards/ui_card_base_card_potion02.webp" x="218" y="98" width="280" height="304"/>
          <image href="./assets/cards/ui_card_base_card_potion01.webp" x="104" y="126" width="240" height="368"/>
          <image href="./assets/cards/ui_card_base_card_frame.webp" x="0" y="0" width="600" height="760"/>
        </g>
        <use href="#card-divider"/>
        <use href="#tiles" transform="translate(291 531) rotate(10)"/>
        <g fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round">
          <path d="M253 562Q238 544 249 533Q258 526 269 533Q280 543 265 562ZM252 527H266M255 523H263L259 513Z"/>
          <path fill="currentColor" stroke="none" d="M248 544Q253 541 259 544T270 544Q270 550 264 558H254Q248 551 248 544Z"/>
        </g>
      </svg>
      <span>卡牌一览</span>
    </button>
    <button type="button" class="card-option" id="openDecks">
      <svg class="card-art" viewBox="0 0 552 738" aria-hidden="true">
        <g transform="translate(-42 -34) scale(1.06)">
          <image href="./assets/cards/ui_card_base_deck_bg.webp" x="0" y="0" width="600" height="760"/>
          <image href="./assets/cards/ui_card_base_deck_effect_frame.webp" x="0" y="0" width="600" height="760"/>
          <image href="./assets/cards/ui_card_base_deck_card02.webp" x="140" y="293" width="360" height="240"/>
          <image href="./assets/cards/ui_card_base_deck_card01.webp" x="110" y="69" width="376" height="352"/>
          <image href="./assets/cards/ui_card_base_deck_frame.webp" x="0" y="0" width="600" height="760"/>
        </g>
        <use href="#card-divider"/>
        <path fill="currentColor" d="M276 516H286Q289 516 289 519V551Q289 554 286 554H263L282 549Z"/>
        <path d="M267 557H293V520M271 561H297V524M275 565H301V528" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" fill="none"/>
        <use href="#tiles" transform="translate(268 531) rotate(-14)"/>
      </svg>
      <span>牌组编辑</span>
    </button>
    <a class="card-option" id="openCollection" href="https://shadowverse-wb.com/chs/cards/" target="_blank" rel="noopener noreferrer">
      <svg class="card-art" viewBox="0 0 552 738" aria-hidden="true">
        <g transform="translate(-42 -34) scale(1.06)">
          <image href="./assets/cards/ui_card_base_collection.webp" x="0" y="0" width="600" height="760"/>
          <image href="./assets/cards/ui_card_base_deck_effect_frame.webp" x="0" y="0" width="600" height="760"/>
          <image href="./assets/cards/ui_card_base_collectionbook.webp" x="84" y="156" width="432" height="304"/>
          <image href="./assets/cards/ui_card_base_collection_frame.webp" x="0" y="0" width="600" height="760"/>
        </g>
        <use href="#card-divider"/>
        <g fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round">
          <path d="M249 519V551H303V519M254 516L276 521L298 516V546L276 549L254 546ZM276 521V549M244 525H250M244 535H250M244 545H250"/>
          <path d="M259 522L272 525V542L259 540ZM281 525L294 522V540L281 542ZM259 531L272 533M281 533L294 531M265 524V541M288 524V541" stroke-width="2.2"/>
          <path d="M267 551Q267 557 276 557M281 557L286 559L281 561L277 559Z"/>
        </g>
      </svg>
      <span>卡牌图鉴</span>
    </a>
  </div>
</section>
`);
