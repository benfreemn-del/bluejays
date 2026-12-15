import { NextResponse } from "next/server";

/** The small server-rendered pages Dalton's phone alert links open. */

export const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function tapPage(title: string, inner: string, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>${esc(title)}</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark}
body{margin:0;background:#0b0d0a;color:#ece7da;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:480px;margin:0 auto;padding:28px 18px 48px}
h1{font-size:26px;margin:0 0 4px;color:#fff;text-transform:uppercase;letter-spacing:.01em}
p{margin:6px 0;color:#ece7dacc}
.k{font:600 12px/1 ui-monospace,Consolas,monospace;letter-spacing:.16em;color:#8fe04e;margin:22px 0 8px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
button,a.b{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:12px;border:0;font:700 16px system-ui,sans-serif;text-decoration:none;cursor:pointer}
button{background:#8fe04e;color:#0b0d0a;width:100%}
a.b{background:#ffffff14;color:#fff;margin-top:8px}
a.b.main{background:#8fe04e;color:#0b0d0a;margin-top:14px}
a.t{color:#8fe04e}
label{display:block;font-size:13px;color:#ece7da99;margin:0 0 12px}
input[type=date],select{display:block;width:100%;min-height:50px;margin-top:5px;padding:0 12px;border-radius:12px;border:1px solid #ffffff24;background:#161a14;color:#fff;font:16px system-ui,sans-serif;-webkit-appearance:none;appearance:none}
select{padding-right:34px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%238fe04e' stroke-width='2'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center}
label.c{display:flex;align-items:center;gap:10px;font-size:15px;color:#ece7da}
label.c input{width:22px;height:22px;accent-color:#8fe04e}
.when{font-size:20px;font-weight:700;color:#8fe04e;margin:4px 0 0}
.warn{color:#f2b33d}
details{margin-top:26px;border-top:1px solid #ffffff1a;padding-top:16px}
summary{cursor:pointer;min-height:32px;color:#ece7dacc}
details form{margin-top:14px}
.ok{border:1px solid #8fe04e66;background:#8fe04e14;border-radius:14px;padding:16px;margin-top:14px}
</style></head><body><main>${inner}</main></body></html>`;
  return new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
