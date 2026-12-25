export const css = `
body { margin: 0; min-height: 100vh; color: #fff; font-family: 'Comic Neue', 'Comic Sans MS', 'Trebuchet MS', sans-serif;
  background: radial-gradient(#ffffff14 1.5px, transparent 2px) 0 0 / 16px 16px, #24325c; }
main { max-width: 960px; margin: 0 auto; padding: 24px 16px 48px; text-align: center; }
h1 { display: inline-block; margin: 8px 0 36px; padding: 8px 28px; font-size: 2.4rem; background: #ffd23f; color: #1b2038;
  border: 4px solid #1b2038; box-shadow: 8px 8px 0 #e8603c; transform: rotate(-2deg); }
.etagere { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 32px; align-items: end; }
button { font: inherit; font-weight: bold; cursor: pointer; padding: 10px 18px; background: #ffd23f; color: #1b2038;
  border: 3px solid #1b2038; border-radius: 8px; box-shadow: 3px 3px 0 #1b2038; }
button:disabled { opacity: .35; cursor: default; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.album { padding: 8px; background: #fff; }
.album:hover { box-shadow: 8px 8px 0 #e8603c; }
.album svg { display: block; width: 100%; height: auto; }
.album span { display: block; padding: 10px 4px 4px; font-size: 1.2rem; }
.page svg { display: block; margin: 0 auto; width: auto; height: auto; max-width: 100%; max-height: 80vh;
  background: #fff; box-shadow: 10px 10px 0 #0f1630; }
nav { display: flex; gap: 12px; justify-content: center; align-items: center; flex-wrap: wrap; margin: 0 0 20px; }
`
