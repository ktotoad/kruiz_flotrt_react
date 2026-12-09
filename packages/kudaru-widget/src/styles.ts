export const CSS = `
:host {
  all: initial;
  display: block;
  font-family: var(--kudaru-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  color: var(--kudaru-color-text, #212a33);
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}
.wrap {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  background: var(--kudaru-color-bg, #ffffff);
  color: var(--kudaru-color-text, #212a33);
  border: 1px solid var(--kudaru-color-border, #e4ebf1);
  border-radius: var(--kudaru-radius, 16px);
  padding: 16px;
  font-family: inherit;
}
.wrap * { box-sizing: border-box; max-width: 100%; }
.wrap.theme-dark {
  --kudaru-color-text: #f3f7fa;
  --kudaru-color-bg: #1a222b;
  --kudaru-color-border: #2d3945;
  --kudaru-color-muted: #9aa8b4;
  --kudaru-color-input: #12181f;
  --kudaru-color-card: #12181f;
}
.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.powered {
  font-size: 12px;
  color: var(--kudaru-color-muted, #6b7782);
  text-decoration: none;
}
.form {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}
@media (min-width: 720px) {
  .form { grid-template-columns: 1fr 1fr 1fr 1fr; }
  .field-dates { grid-column: span 2; }
  .field-submit { grid-column: 1 / -1; }
}
.field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.field-dates .row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.field-nights .row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
label { font-size: 12px; color: var(--kudaru-color-muted, #6b7782); font-weight: 600; }
input, select {
  width: 100%;
  height: 42px;
  border: 1px solid var(--kudaru-color-border, #e4ebf1);
  border-radius: calc(var(--kudaru-radius, 16px) - 6px);
  padding: 0 10px;
  background: var(--kudaru-color-input, #f3f7fa);
  color: inherit;
  font: inherit;
  font-size: 14px;
  outline: none;
}
input:focus, select:focus { border-color: var(--kudaru-color-primary, #00b8e6); }
button {
  font: inherit;
  cursor: pointer;
  border: 0;
}
.btn {
  height: 44px;
  padding: 0 16px;
  border-radius: 22px;
  background: var(--kudaru-color-primary, #00b8e6);
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  width: 100%;
}
.btn:disabled { opacity: 0.6; cursor: default; }
.btn-more {
  margin: 12px auto 0;
  display: block;
  background: transparent;
  color: var(--kudaru-color-primary, #00b8e6);
  border: 1px solid var(--kudaru-color-primary, #00b8e6);
  width: auto;
  min-width: 180px;
  padding: 0 20px;
}
.status {
  margin-top: 14px;
  font-size: 14px;
  color: var(--kudaru-color-muted, #6b7782);
  text-align: center;
}
.status.error { color: #c0392b; }
.results {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-top: 16px;
}
@media (min-width: 560px) {
  .results { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 920px) {
  .results { grid-template-columns: 1fr 1fr 1fr; }
}
.card {
  display: flex;
  flex-direction: column;
  background: var(--kudaru-color-card, #f8fbfd);
  border: 1px solid var(--kudaru-color-border, #e4ebf1);
  border-radius: calc(var(--kudaru-radius, 16px) - 4px);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  min-width: 0;
}
.card:hover { border-color: var(--kudaru-color-primary, #00b8e6); }
.photo {
  display: block;
  width: 100%;
  height: 140px;
  object-fit: cover;
  background: #d7e1ea;
}
.photo-fallback {
  width: 100%;
  height: 140px;
  background: linear-gradient(135deg, #00b8e6 0%, #318eec 100%);
}
.body { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.card-title {
  font-size: 15px;
  font-weight: 700;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.meta { font-size: 12px; color: var(--kudaru-color-muted, #6b7782); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.price { font-size: 16px; font-weight: 800; margin-top: 4px; }
.details {
  margin-top: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--kudaru-color-primary, #00b8e6);
}
`;
