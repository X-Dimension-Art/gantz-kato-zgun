const t=`

#thumbs { display: none; }      
html.touch #click-to-play { font-size: calc(15px * var(--k)); --hair: 2px; touch-action: manipulation; }
html.touch #click-to-play .legend { display: none; }
html.touch #click-to-play .row { height: max(48px, calc(48px * var(--k))); margin: 0; padding-left: calc(22px * var(--k)); white-space: nowrap; }
html.touch #click-to-play .row::before { left: calc(9px * var(--k)); width: 14px; height: 14px; margin: -7px 0 0 -7px; }
html.touch #click-to-play .row::after { left: calc(9px * var(--k)); width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px; }
html.touch #click-to-play .val { height: 100%; }
html.touch #click-to-play .val b { height: 100%; display: flex; align-items: center; justify-content: center; min-width: 44px; margin-right: 8px; line-height: 1.2; }
html.touch #click-to-play .val b:last-child { margin-right: 0; }
html.touch #click-to-play .val b.is::after { top: auto; bottom: 8px; }
html.touch #click-to-play h1 small, html.touch #click-to-play h1 small:lang(ja) { margin-top: 5px; padding-top: 7px; font-size: max(12px, calc(12px * var(--k))); }
html.touch #click-to-play h1 .big { font-size: calc(33px * var(--k)); line-height: 1.12; margin-left: -2px; }
html.touch #click-to-play:lang(en) h1 .big { font-size: calc(38px * var(--k)); line-height: 1; }
html.touch #click-to-play h1 .head { font-size: calc(28px * var(--k)); }
html.touch #click-to-play .list { display: grid; align-content: start; }
html.touch #click-to-play .list > * { grid-column: 1 / -1; }
html.touch #click-to-play .list > hr { display: none; }
html.touch #click-to-play .foot { left: calc(var(--sl) + 14px); right: auto; bottom: calc(var(--sb) + 8px); }
html.touch #click-to-play .note, html.touch #click-to-play .foot { pointer-events: none; }      
html.touch #click-to-play.p-start .note:empty { display: none; }
html.touch #click-to-play.p-start .foot { left: auto; right: calc(100% + 4px); width: max-content; }      
html.touch #click-to-play .fan { font-size: max(12px, calc(11px * var(--k))); white-space: normal; max-width: calc(100 * var(--W) - min(440px * var(--k), 61 * var(--W)) - var(--sl) - var(--sr) - 28px); line-height: 1.35; text-wrap: balance; word-break: keep-all; text-align: left; }


html.touch #click-to-play.p-start .col, html.touch #click-to-play.p-pause .col { left: auto; right: calc(var(--sr) + 12px); width: calc(min(440px * var(--k), 61 * var(--W))); }
html.touch #click-to-play.p-start h1, html.touch #click-to-play.p-pause h1 { left: calc(22px * var(--k)); bottom: auto; top: calc(var(--st) + 10px * var(--k)); }
html.touch body:has(#click-to-play:is(.p-pause, .p-options, .p-controls):not(.hidden)) :is(#hud, #support) { visibility: hidden; }      
html.touch #click-to-play.p-pause h1 { top: calc(var(--st) + 22px * var(--k)); }
html.touch #click-to-play.p-start .list, html.touch #click-to-play.p-pause .list { top: auto; bottom: calc(var(--sb) + 10px); grid-template-columns: auto auto 1fr; gap: calc(5px * var(--k)) 8px; align-items: center; }
html.touch #click-to-play.p-start .r-level { order: 1; }
html.touch #click-to-play.p-start .what { order: 2; font-size: max(12px, calc(12px * var(--k))); line-height: 1.25; padding: 0 0 2px calc(22px * var(--k)); margin: -3px 0 0; }
html.touch #click-to-play.p-start .r-lang { order: 3; }
html.touch #click-to-play.p-pause .r-level { order: 1; font-size: max(14px, calc(15px * var(--k))); }
html.touch #click-to-play.p-pause .r-level .name { font-size: max(15px, calc(17px * var(--k))); margin-right: calc(16px * var(--k)); letter-spacing: .04em; }
html.touch #click-to-play.p-start .r-level .name, html.touch #click-to-play.p-start .r-lang .name { width: calc(84px * var(--k)); }
html.touch #click-to-play.p-pause .row.r-again { order: 2; grid-column: 1 / 3; justify-self: stretch; }
html.touch #click-to-play.p-pause .row.r-photo { order: 2; grid-column: 3; justify-self: end; min-width: calc(min(172px * var(--k), 26 * var(--W))); }
html.touch #click-to-play.p-start .row.r-options, html.touch #click-to-play.p-pause .row.r-options { order: 4; grid-column: 1; }
html.touch #click-to-play.p-start .row.r-controls, html.touch #click-to-play.p-pause .row.r-controls { order: 4; grid-column: 2; }
html.touch #click-to-play.p-start .row.r-options, html.touch #click-to-play.p-start .row.r-controls, html.touch #click-to-play.p-pause .row.r-options, html.touch #click-to-play.p-pause .row.r-controls, html.touch #click-to-play.p-pause .row.r-again, html.touch #click-to-play.p-pause .row.r-photo {
  height: max(48px, calc(46px * var(--k))); padding: 0 calc(13px * var(--k)); justify-content: center; font-size: max(14px, calc(16px * var(--k))); letter-spacing: .03em; box-shadow: inset 0 0 0 1px rgba(233,236,238,.28); background: rgba(5,8,12,.5); border-radius: 4px; align-self: end; }
html.touch #click-to-play.p-start .row.r-start, html.touch #click-to-play.p-pause .row.r-goOn, html.touch #click-to-play.p-start .load { order: 5; grid-column: 3; justify-self: end; align-self: end; justify-content: center; box-sizing: border-box; border-radius: 5px;
  height: max(60px, calc(62px * var(--k))); min-width: calc(min(172px * var(--k), 26 * var(--W))); padding: 0 16px; font-size: calc(28px * var(--k)); color: #fff; letter-spacing: .08em; box-shadow: inset 0 0 0 1.6px #8fdcf2, 0 0 18px rgba(143,220,242,.28); background: rgba(10,30,40,.72); }
html.touch #click-to-play.p-start .load { font-size: max(13px, calc(15px * var(--k))); box-shadow: inset 0 0 0 1px rgba(143,220,242,.4); }
html.touch #click-to-play .row.r-start::before, html.touch #click-to-play .row.r-start::after, html.touch #click-to-play .row.r-goOn::before, html.touch #click-to-play .row.r-goOn::after, html.touch #click-to-play .row.r-options::before, html.touch #click-to-play .row.r-options::after,
html.touch #click-to-play .row.r-controls::before, html.touch #click-to-play .row.r-controls::after, html.touch #click-to-play .row.r-again::before, html.touch #click-to-play .row.r-again::after, html.touch #click-to-play .row.r-photo::before, html.touch #click-to-play .row.r-photo::after { display: none; }
html.touch #click-to-play.p-pause .note { left: calc(22px * var(--k)); bottom: auto; top: calc(var(--st) + 60px * var(--k)); font-size: max(12px, calc(12px * var(--k))); line-height: 1.3; min-height: 0; }


html.touch #click-to-play.p-options .col, html.touch #click-to-play.p-controls .col { left: calc(var(--sl) + 8px); right: calc(var(--sr) + 8px); width: auto; }
html.touch #click-to-play.p-options .wash, html.touch #click-to-play.p-controls .wash { background: rgba(3,4,7,.965); }
html.touch #click-to-play.p-options h1, html.touch #click-to-play.p-controls h1 { left: calc(20px * var(--k)); top: calc(var(--st) + 14px); }
html.touch #click-to-play.p-options h1 .head, html.touch #click-to-play.p-controls h1 .head { font-size: calc(22px * var(--k)); }
html.touch #click-to-play.p-options .list, html.touch #click-to-play.p-controls .list { top: calc(var(--st) + 56px); }
html.touch #click-to-play.p-options .row.do.r-back, html.touch #click-to-play.p-controls .row.do.r-back { position: absolute; right: 0; top: -52px; height: 48px; min-width: 104px; padding: 0 16px; justify-content: center; font-size: max(15px, calc(17px * var(--k))); box-shadow: inset 0 0 0 1px rgba(233,236,238,.4); border-radius: 4px; }
html.touch #click-to-play.p-options .row.do::before, html.touch #click-to-play.p-options .row.do::after, html.touch #click-to-play.p-controls .row.do::before, html.touch #click-to-play.p-controls .row.do::after { display: none; }
html.touch #click-to-play.p-options .list { grid-template-columns: 1fr 1fr; column-gap: calc(14px * var(--k)); }
html.touch #click-to-play.p-options .list > * { grid-column: auto; }
html.touch #click-to-play.p-options .row .name { width: calc(100px * var(--k)); line-height: 1.2; white-space: normal; font-size: max(13px, calc(14px * var(--k))); }
html.touch #click-to-play.p-options .row.r-back .name { width: auto; }
html.touch #click-to-play.p-options .val b { font-size: max(13px, calc(14px * var(--k))); }

html.touch.low #click-to-play.p-options h1 { top: calc(var(--st) + 4px); }
html.touch.low #click-to-play.p-options h1 .head { font-size: 17px; }
html.touch.low #click-to-play.p-options .list { top: calc(var(--st) + 26px); }
html.touch.low #click-to-play.p-options .row:not(.do) { height: 44px; }
html.touch.low #click-to-play.p-options .row:nth-child(even of .row:not(.do)) { top: 26px; }
html.touch.low #click-to-play.p-options .row.do.r-back { top: -22px; }
html.touch.low #click-to-play.p-options .note { display: none; }

html.touch #click-to-play .row { color: #c4ccd0; }
html.touch #click-to-play .row.on, html.touch #click-to-play .val b.is { color: #fff; }
html.touch #click-to-play .val b { color: #929ba1; }
html.touch #click-to-play .bar { width: calc(min(150px * var(--k), 19 * var(--W))); height: 44px; }
html.touch #click-to-play .val em { min-width: 2.6em; }
html.touch #click-to-play.p-options .note { left: calc(100px * var(--k)); right: 118px; top: calc(var(--st) + 8px); bottom: auto; height: 42px; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 12px; line-height: 1.2; white-space: normal; }
html.touch #click-to-play.p-controls dl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 6px; margin: 0; }
html.touch #click-to-play.p-controls dl div { display: flex; align-items: center; height: max(52px, calc(52px * var(--k))); min-width: 0; }
html.touch #click-to-play.p-controls dt { --g: calc(0.78px * var(--k)); width: calc(40px * var(--k)); margin: 0 8px 0 2px; }
html.touch #click-to-play.p-controls dd { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; font-size: max(13px, calc(14px * var(--k))); line-height: 1.2; }
html.touch #click-to-play.p-controls dd small { font-size: max(12px, calc(11px * var(--k))); }
html.touch #click-to-play.p-controls .note { bottom: calc(var(--sb) + 6px); text-align: center; font-size: max(12px, calc(12px * var(--k))); line-height: 1.25; min-height: 0; }


html.touch #grab-key { --b: clamp(0.92, var(--k), 1.3); left: calc(var(--sl) + 138px * var(--b)); right: calc(var(--sr) + 282px * var(--b)); bottom: calc(var(--sb) + 6px); }
html.touch #help { display: flex; justify-content: center; transform: translateY(8px); font-size: max(14px, calc(16px * var(--k))); }
html.touch #help.on { transform: none; }
html.touch #help > div { max-width: 100%; column-gap: 8px; padding: 7px 10px 8px 8px; }
html.touch #help small { font-size: max(12px, .78em); }
html.touch #grab-key { width: auto; transform: none; bottom: calc(var(--sb) + 10px); }
html.touch #grab-key svg { width: calc(170px * max(1, var(--b))); max-width: 100%; margin: 0 auto; }
html.touch #target { top: calc(var(--st) + 34px); font-size: max(14px, calc(15px * var(--k))); }
html.touch #gift .who, html.touch #gift .line { bottom: auto; top: calc(var(--st) + 82px); left: calc(var(--sl) + 14px); }
html.touch #gift .who.on ~ .line, html.touch #gift .who.now ~ .line, html.touch #gift .who.bye ~ .line { left: calc(var(--sl) + 60px); }
html.touch #gift .line small { font-size: max(13px, calc(14px * var(--k))); }
html.touch #scene-skip, html.touch #change-skip { right: calc(var(--sr) + 14px); bottom: calc(var(--sb) + 10px); }
html.touch body:has(#touch.on) #scene-skip { display: none; }      


html.touch #score-ui { z-index: 6; padding: 0 calc(var(--sr) + 6px) calc(var(--sb) + 6px) calc(var(--sl) + 6px); touch-action: none; --col: 100px; }
html.touch body:has(#score-ui.on) :is(#scene-skip, .scene-bar, #target, #help, #grab-key, #gift) { display: none; }
html.touch #score-ui > div { display: flex; flex-direction: column; align-items: stretch; gap: 8px; width: var(--col); }
html.touch #score-ui button, html.touch #score-ui [data-do=level] { box-sizing: border-box; flex-direction: column; justify-content: center; gap: 2px; width: 100%; min-height: 50px; padding: 5px 5px; border: 1.4px solid rgba(207,238,227,.6); border-radius: 8px; background: rgba(4,8,7,.76); opacity: 1; text-align: center; }
html.touch #score-ui button:active { background: rgba(207,238,227,.26); }
html.touch #score-ui kbd, html.touch #score-ui [data-do=save], html.touch #score-ui .card-other { display: none; }
html.touch #score-ui button span, html.touch #score-ui [data-do=level] span { flex-direction: column; align-items: center; gap: 2px; margin: 0; max-width: 100%; min-width: 0; }
html.touch #score-ui i, html.touch #score-ui [data-do=level] i, html.touch #score-ui .card i { display: flex; justify-content: center; height: 24px; max-width: 100%; }
html.touch #score-ui i canvas { width: auto; height: auto; max-width: 100%; max-height: 100%; object-fit: contain; }
html.touch #score-ui small, html.touch #score-ui [data-do=level] small { font-size: 12px; line-height: 1.15; letter-spacing: 0; white-space: normal; }
html.touch #score-ui small:empty { display: none; }
html.touch #score-ui .card { padding-left: 1px; padding-right: 1px; }      
html.touch #score-ui [data-do=again] { min-height: 64px; border-color: #dcfff2; }
html.touch #score-ui [data-do=again] i { height: 28px; }
html.touch #score-ui .card-box { position: static; display: flex; width: 100%; }
html.touch #score-ui .card-box[hidden] { visibility: hidden; }
html.touch #score-ui .card { min-height: 68px; border-color: #fff; background: rgba(30,70,56,.9); box-shadow: 0 0 16px rgba(190,255,224,.35); }
html.touch #score-ui .card i { height: 28px; }
html.touch #score-ui .why { display: none; }
html.touch #score-ui .help { position: absolute; bottom: calc(var(--sb) + 142px); right: calc(var(--sr) + 2px); width: calc(max(var(--col) + 8px, 86px)); white-space: normal; word-break: keep-all; overflow-wrap: normal; text-align: center; font-size: 12px; line-height: 1.3; }

html.touch #score-ui.roomy button, html.touch #score-ui.roomy [data-do=level] { min-height: 64px; }
html.touch #score-ui.roomy small, html.touch #score-ui.roomy [data-do=level] small { font-size: 14px; }
html.touch #score-ui.roomy i, html.touch #score-ui.roomy [data-do=level] i, html.touch #score-ui.roomy .card i, html.touch #score-ui.roomy [data-do=again] i { height: 34px; }
html.touch #score-ui.roomy [data-do=again], html.touch #score-ui.roomy .card { min-height: 82px; }
html.touch #score-ui.roomy .why { display: block; width: auto; margin: 0; pointer-events: none; }
html.touch #score-ui.roomy .why i { display: flex; flex-direction: column; align-items: center; height: auto; }
html.touch #score-ui.roomy .why i canvas { height: 24px; margin: 0; }
html.touch #score-ui.roomy .why small { font-size: 13px; }
html.touch #score-ui.roomy .help { bottom: calc(var(--sb) + 180px); }


#upright { position: fixed; inset: 0; z-index: 20; display: none; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; padding: 24px 24px calc(env(safe-area-inset-bottom) + 22px); color: #eef2f3; touch-action: manipulation;
  background: linear-gradient(rgba(3,4,7,.34), rgba(3,4,7,.30) 30%, rgba(3,4,7,.90) 66%), #030407 url(./v-2c705ac53d/assets/street.jpg) 34% 50% / cover; font: 500 16px/1.5 "Hiragino Sans", "Yu Gothic", "Noto Sans JP", "Helvetica Neue", sans-serif; }
#upright.on { display: flex; }
#upright .t { position: absolute; left: 0; right: 0; top: calc(env(safe-area-inset-top) + 34px); font: 300 34px/1.2 "Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif; text-shadow: 0 2px 12px #000; }
#upright .t small { display: block; margin-top: 8px; font: 500 12px/1 "Avenir Next", "Helvetica Neue", sans-serif; letter-spacing: .3em; color: #c9d1d5; }
#upright svg { width: 108px; height: 108px; fill: none; stroke: #eef2f3; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; overflow: visible; margin-bottom: 14px; }
#upright .phone { transform-origin: 50% 50%; animation: tturn 2.2s cubic-bezier(.6,0,.25,1) infinite; }
@keyframes tturn { 0%, 18% { transform: rotate(0deg); } 55%, 88% { transform: rotate(-90deg); } 100% { transform: rotate(0deg); } }
#upright h2 { font: inherit; font-size: 20px; margin: 0 0 26px; }
#upright p { font-size: 13px; color: #b9c2c7; margin: 0 0 8px; }
#upright button, #tcorner button { all: unset; box-sizing: border-box; cursor: pointer; }
#upright .turn { min-height: 52px; padding: 13px 26px; border: 1px solid #8fdcf2; }
#upright .langs { display: flex; gap: 26px; margin-top: 18px; }
#upright .langs button { min-height: 48px; min-width: 64px; display: flex; align-items: center; justify-content: center; color: #9aa3a9; }
#upright .langs button.is { color: #fff; text-decoration: underline; text-decoration-color: #8fdcf2; text-underline-offset: 7px; }
#upright .fan { font-size: 12px; color: #9aa3a9; margin-top: 8px; }

#tcorner { position: absolute; right: calc(var(--sr) + 8px); top: calc(var(--st) + 4px); z-index: 5; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; color: #cfd6da; }
html.touch body:has(#click-to-play:is(.p-options, .p-controls)) #tcorner { flex-direction: row; right: calc(var(--sr) + 14px + max(112px, 126px * var(--k))); }      
#tcorner button { min-width: 48px; height: 48px; display: none; align-items: center; justify-content: center; gap: 6px; font: 500 12px/1 "Hiragino Sans", "Helvetica Neue", sans-serif; padding: 0 8px; }
#tcorner button.on { display: flex; }
#tcorner svg { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
`;export{t as PAGES_CSS};
