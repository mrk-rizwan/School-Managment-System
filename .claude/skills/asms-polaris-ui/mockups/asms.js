/* ASMS v5 — icons (20px, Polaris-style line glyphs) and small interactions. */
(function(){
const S='fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const P={
home:'<path d="M3.5 9 10 3.75 16.5 9v6.5a1.25 1.25 0 0 1-1.25 1.25H12.5V12.5h-5v4.25H4.75A1.25 1.25 0 0 1 3.5 15.5z"/>',
students:'<circle cx="10" cy="6.75" r="3"/><path d="M4.25 16.5c.4-3 2.8-4.75 5.75-4.75s5.35 1.75 5.75 4.75"/>',
admissions:'<circle cx="8.5" cy="6.75" r="3"/><path d="M3 16.5c.4-3 2.6-4.75 5.5-4.75 1.2 0 2.3.3 3.2.9"/><path d="M15.25 11.5v5M12.75 14h5"/>',
attendance:'<rect x="4" y="3.75" width="12" height="13" rx="2"/><path d="M7.5 3.75v-.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v.5"/><path d="m7.25 10.75 1.9 1.9 3.6-3.9"/>',
fees:'<rect x="2.75" y="5" width="14.5" height="10" rx="2"/><circle cx="10" cy="10" r="2"/><path d="M5.5 8v4M14.5 8v4"/>',
results:'<path d="M10 2.75 12.1 7l4.65.65-3.37 3.3.8 4.62L10 13.4l-4.18 2.17.8-4.62-3.37-3.3L7.9 7z"/>',
timetable:'<rect x="3.25" y="4.25" width="13.5" height="12.5" rx="2"/><path d="M3.25 8h13.5M7 2.75v3M13 2.75v3"/>',
staff:'<circle cx="7.5" cy="7" r="2.5"/><circle cx="13.75" cy="7.75" r="2"/><path d="M2.75 15.75c.35-2.5 2.2-4 4.75-4s4.4 1.5 4.75 4"/><path d="M13 11.85c2.05-.1 3.75 1.1 4.25 3.4"/>',
messages:'<path d="M3.5 5.5A2.25 2.25 0 0 1 5.75 3.25h8.5A2.25 2.25 0 0 1 16.5 5.5v6a2.25 2.25 0 0 1-2.25 2.25H9l-3.75 3v-3h0a1.75 1.75 0 0 1-1.75-1.75z"/>',
reports:'<path d="M4.5 16V10M8.5 16V5M12.5 16v-7M16.5 16V3.5"/>',
transport:'<rect x="3.5" y="3.5" width="13" height="11" rx="2.25"/><path d="M3.5 9.5h13M6.5 17v-2.5M13.5 17v-2.5"/><circle cx="6.75" cy="12" r=".5" fill="currentColor"/><circle cx="13.25" cy="12" r=".5" fill="currentColor"/>',
settings:'<circle cx="10" cy="10" r="2.25"/><path d="M8.6 2.9h2.8l.45 2.05 1.6.92 2-.65 1.4 2.43-1.55 1.4v1.9l1.55 1.4-1.4 2.43-2-.65-1.6.92-.45 2.05H8.6l-.45-2.05-1.6-.92-2 .65-1.4-2.43 1.55-1.4v-1.9L3.15 7.65l1.4-2.43 2 .65 1.6-.92z"/>',
search:'<circle cx="8.75" cy="8.75" r="5"/><path d="m12.5 12.5 4 4"/>',
bell:'<path d="M5.25 8.5a4.75 4.75 0 0 1 9.5 0v3.25l1.5 2.5H3.75l1.5-2.5z"/><path d="M8.25 16.5a1.85 1.85 0 0 0 3.5 0"/>',
chevdown:'<path d="m6 8 4 4 4-4"/>',chevup:'<path d="m6 12 4-4 4 4"/>',chevright:'<path d="m8 6 4 4-4 4"/>',chevleft:'<path d="m12 6-4 4 4 4"/>',
selector:'<path d="m7 8 3-3 3 3M7 12l3 3 3-3"/>',
back:'<path d="M16 10H4.5M9 5 4 10l5 5"/>',
up:'<path d="M6 14 14 6M8 6h6v6"/>',down:'<path d="M6 6l8 8M14 8v6H8"/>',
pencil:'<path d="m12.75 4.25 3 3L7.5 15.5l-3.75.75.75-3.75z"/><path d="m11 6 3 3"/>',
calendar:'<rect x="3.25" y="4.25" width="13.5" height="12.5" rx="2.25"/><path d="M3.25 8.25h13.5M7 2.75v2.5M13 2.75v2.5"/>',
filter:'<path d="M3.5 5.5h13M6 10h8M8.5 14.5h3"/>',
sort:'<path d="M6.5 4v12M3.75 13.25 6.5 16l2.75-2.75M13.5 16V4M10.75 6.75 13.5 4l2.75 2.75"/>',
searchfilter:'<circle cx="7.5" cy="7.5" r="4"/><path d="m10.5 10.5 2.5 2.5M12 4.5h5M14 8.5h3M10 16.5h7"/>',
plus:'<path d="M10 4.5v11M4.5 10h11"/>',x:'<path d="m5.5 5.5 9 9M14.5 5.5l-9 9"/>',
checkc:'<circle cx="10" cy="10" r="6.75"/><path d="m7.25 10.25 1.9 1.85 3.6-3.85"/>',
check:'<path d="m5 10.5 3.25 3.25L15 6.5"/>',
alert:'<circle cx="10" cy="10" r="6.75"/><path d="M10 6.5v4M10 13.25v.25"/>',
info:'<circle cx="10" cy="10" r="6.75"/><path d="M10 9.25v4M10 6.5v.25"/>',
inbox:'<path d="M3.25 11.5 5 4.75h10l1.75 6.75v3.25a1.5 1.5 0 0 1-1.5 1.5H4.75a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M3.25 11.5h3.5l1 1.75h4.5l1-1.75h3.5"/>',
receipt:'<path d="M5 2.75h10v14.5l-2-1.25-1.5 1.25L10 16l-1.5 1.25L7 16l-2 1.25z"/><path d="M7.5 6.5h5M7.5 9.5h5M7.5 12.5h3"/>',
slip:'<path d="M5.25 2.75h6.5l3 3v10.5a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1z"/><path d="M11.5 2.75v3.25h3.25M10 14v-5M7.75 11 10 8.75 12.25 11"/>',
leave:'<rect x="3.25" y="4.25" width="13.5" height="12.5" rx="2.25"/><path d="M3.25 8.25h13.5M7 2.75v2.5M13 2.75v2.5M8 11l4 3.5M12 11l-4 3.5"/>',
more:'<circle cx="5" cy="10" r=".9" fill="currentColor"/><circle cx="10" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/>',
print:'<path d="M6 7.5V3.25h8V7.5"/><rect x="3" y="7.5" width="14" height="6.5" rx="1.75"/><path d="M6 12h8v4.75H6z"/>',
phone:'<path d="M5.5 3.25h2.25l1.25 3.25-1.75 1.25a8.5 8.5 0 0 0 4.75 4.75l1.25-1.75 3.25 1.25v2.25a1.75 1.75 0 0 1-1.75 1.75A12.25 12.25 0 0 1 3.75 5a1.75 1.75 0 0 1 1.75-1.75z"/>',
whatsapp:'<path d="M4.25 16 5 13.1A6.5 6.5 0 1 1 7.1 15.2z"/><path d="M8 7.5c0 2.2 2.2 4.5 4.5 4.5l.75-1.25-1.5-.75-.75.75c-.9-.4-1.6-1.1-2-2l.75-.75-.75-1.5z" stroke-width="1.1"/>',
mail:'<rect x="3" y="4.75" width="14" height="10.5" rx="2"/><path d="m3.5 6 6.5 5 6.5-5"/>',
location:'<path d="M10 17s-5.25-4.75-5.25-8.75a5.25 5.25 0 0 1 10.5 0C15.25 12.25 10 17 10 17z"/><circle cx="10" cy="8.25" r="1.75"/>',
export:'<path d="M10 12V3.5M6.75 6.5 10 3.25l3.25 3.25"/><path d="M4.5 11v4a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-4"/>',
import:'<path d="M10 3.5V12M6.75 9 10 12.25 13.25 9"/><path d="M4.5 11v4a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-4"/>',
approvals:'<path d="M10 2.75 15.75 5v4.5c0 3.6-2.5 6.3-5.75 7.75C6.75 15.8 4.25 13.1 4.25 9.5V5z"/><path d="m7.5 10 1.75 1.75L12.75 8.25"/>',
cash:'<rect x="2.75" y="5" width="14.5" height="10" rx="2"/><circle cx="10" cy="10" r="2"/>',
wallet:'<path d="M15.25 7V5.75a1.5 1.5 0 0 0-1.5-1.5h-8.5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a1.5 1.5 0 0 0 1.5-1.5V8.5a1.5 1.5 0 0 0-1.5-1.5H5.25"/><circle cx="13" cy="11.25" r=".75" fill="currentColor"/>',
bank:'<path d="M3 7.75 10 3.5l7 4.25M4.5 8.5v6M8 8.5v6M12 8.5v6M15.5 8.5v6M3 16.5h14"/>',
mobile:'<rect x="6" y="2.75" width="8" height="14.5" rx="1.75"/><path d="M9 14.75h2"/>',
manual:'<path d="M4.25 15.75h11.5M5.5 12.75l7.75-7.75 2 2-7.75 7.75H5.5z"/>',
chartsearch:'<path d="M3.5 15.5v-11M3.5 15.5h6"/><path d="m5.5 11.5 2.5-3 2 2 3-4"/><circle cx="13.75" cy="13.25" r="2.25"/><path d="m15.4 14.9 1.6 1.6"/>',
clock:'<circle cx="10" cy="10" r="6.75"/><path d="M10 6.5V10l2.25 1.5"/>',
note:'<path d="M4.75 3.25h10.5v9.5l-4 4h-6.5z"/><path d="M11.25 16.75v-4h4M7.5 7h5M7.5 10h3"/>',
attach:'<path d="m15.25 9.25-5.3 5.3a3.25 3.25 0 0 1-4.6-4.6l5.65-5.65a2.15 2.15 0 0 1 3.05 3.05L8.5 12.9a1.1 1.1 0 0 1-1.55-1.55l4.95-4.95"/>',
mention:'<circle cx="10" cy="10" r="2.75"/><path d="M12.75 10v1.25a1.75 1.75 0 0 0 3.5 0V10a6.25 6.25 0 1 0-2.5 5"/>',
emoji:'<circle cx="10" cy="10" r="6.75"/><path d="M7.25 11.75c.65.9 1.6 1.5 2.75 1.5s2.1-.6 2.75-1.5"/><circle cx="7.75" cy="8.25" r=".5" fill="currentColor"/><circle cx="12.25" cy="8.25" r=".5" fill="currentColor"/>',
book:'<path d="M10 5.25C8.5 4 6.25 3.75 3.75 4v11.25c2.5-.25 4.75 0 6.25 1.25 1.5-1.25 3.75-1.5 6.25-1.25V4C13.75 3.75 11.5 4 10 5.25z"/><path d="M10 5.25V16.5"/>',
tag:'<path d="M3.5 4.5v4.25L11 16.25a1.25 1.25 0 0 0 1.75 0l3.5-3.5a1.25 1.25 0 0 0 0-1.75L8.75 3.5H4.5a1 1 0 0 0-1 1z"/><circle cx="7" cy="7" r="1" fill="currentColor"/>',
copy:'<rect x="6.75" y="6.75" width="9.5" height="9.5" rx="1.75"/><path d="M13.25 6.75V5a1.25 1.25 0 0 0-1.25-1.25H5A1.25 1.25 0 0 0 3.75 5v7a1.25 1.25 0 0 0 1.25 1.25h1.75"/>',
eye:'<path d="M2.75 10S5.25 4.75 10 4.75 17.25 10 17.25 10 14.75 15.25 10 15.25 2.75 10 2.75 10z"/><circle cx="10" cy="10" r="2.25"/>',
store:'<path d="M3.5 7.5 4.75 3.75h10.5L16.5 7.5M3.5 7.5v8.75h13V7.5M3.5 7.5c0 1.25 1 2 2.15 2s2.2-.75 2.2-2c0 1.25 1 2 2.15 2s2.15-.75 2.15-2c0 1.25 1.05 2 2.2 2s2.15-.75 2.15-2"/>',
person:'<circle cx="10" cy="7" r="3"/><path d="M4.5 16.5c.4-2.75 2.65-4.5 5.5-4.5s5.1 1.75 5.5 4.5"/>',
menu:'<path d="M3.5 6h13M3.5 10h13M3.5 14h13"/>',
cam:'<path d="M3.25 7a1.5 1.5 0 0 1 1.5-1.5h1.75l1.25-1.75h4.5l1.25 1.75h1.75a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H4.75a1.5 1.5 0 0 1-1.5-1.5z"/><circle cx="10" cy="10.5" r="2.75"/>',
signal:'<path d="M3 15h1.5v-2H3zM7 15h1.5v-4H7zM11 15h1.5V8.5H11zM15 15h1.5V6H15z" fill="currentColor" stroke="none"/>',
star:'<path d="M10 2.75 12.1 7l4.65.65-3.37 3.3.8 4.62L10 13.4l-4.18 2.17.8-4.62-3.37-3.3L7.9 7z"/>',
grip:'<circle cx="7.5" cy="6" r=".9" fill="currentColor"/><circle cx="12.5" cy="6" r=".9" fill="currentColor"/><circle cx="7.5" cy="10" r=".9" fill="currentColor"/><circle cx="12.5" cy="10" r=".9" fill="currentColor"/><circle cx="7.5" cy="14" r=".9" fill="currentColor"/><circle cx="12.5" cy="14" r=".9" fill="currentColor"/>'
};
/* Solid glyphs for the navigation, as Polaris nav icons are filled. M = white mask shapes, C = black cut-outs. */
var SOLID={
home:{f:'<path d="M9.47 2.6a.85.85 0 0 1 1.06 0l6 4.8c.3.24.47.6.47.98v7.37a1.75 1.75 0 0 1-1.75 1.75H12.5v-4.25a.75.75 0 0 0-.75-.75h-3.5a.75.75 0 0 0-.75.75v4.25H4.75A1.75 1.75 0 0 1 3 15.75V8.38c0-.38.17-.74.47-.98z"/>'},
students:{f:'<circle cx="10" cy="6.25" r="3.25"/><path d="M3.6 16.1c.55-3.25 3.1-5.1 6.4-5.1s5.85 1.85 6.4 5.1a.95.95 0 0 1-.95 1.15H4.55a.95.95 0 0 1-.95-1.15z"/>'},
admissions:{f:'<circle cx="8.25" cy="6.25" r="3.25"/><path d="M2.1 16.1c.5-3.25 2.95-5.1 6.15-5.1 1.5 0 2.85.4 3.9 1.15a4.5 4.5 0 0 0-.4 5.1H3.05a.95.95 0 0 1-.95-1.15z"/><path d="M15.5 11.25v5.5M12.75 14h5.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>'},
attendance:{m:'<rect x="4" y="3.5" width="12" height="14" rx="2.25"/>',c:'<path d="m7.25 10.6 1.95 1.95 3.6-3.85" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><rect x="6.75" y="2" width="6.5" height="3.5" rx="1.25" fill="#000"/>',f2:'<rect x="7.75" y="2.25" width="4.5" height="2.5" rx=".9"/>'},
fees:{m:'<rect x="2.25" y="4.75" width="15.5" height="10.5" rx="2.25"/>',c:'<circle cx="10" cy="10" r="2.25" fill="#000"/>'},
cash:{m:'<rect x="2.25" y="4.75" width="15.5" height="10.5" rx="2.25"/>',c:'<circle cx="10" cy="10" r="2.25" fill="#000"/>'},
results:{f:'<path d="M9.3 2.95a.78.78 0 0 1 1.4 0l1.86 3.77 4.16.6c.64.1.9.88.43 1.33l-3 2.94.7 4.14a.78.78 0 0 1-1.13.82L10 14.6l-3.72 1.95a.78.78 0 0 1-1.13-.82l.7-4.14-3-2.94a.78.78 0 0 1 .43-1.33l4.16-.6z"/>'},
timetable:{m:'<rect x="3" y="4" width="14" height="13.25" rx="2.25"/>',c:'<rect x="4.6" y="8.6" width="10.8" height="7.05" rx="1" fill="#000"/>',f2:'<path d="M7 2.5v3M13 2.5v3" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>'},
calendar:{m:'<rect x="3" y="4" width="14" height="13.25" rx="2.25"/>',c:'<rect x="4.6" y="8.6" width="10.8" height="7.05" rx="1" fill="#000"/>',f2:'<path d="M7 2.5v3M13 2.5v3" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>'},
staff:{f:'<circle cx="7.5" cy="6.5" r="2.75"/><path d="M1.9 15.9c.45-2.85 2.6-4.4 5.6-4.4s5.15 1.55 5.6 4.4a.95.95 0 0 1-.95 1.1H2.85a.95.95 0 0 1-.95-1.1z"/><circle cx="14" cy="7.25" r="2.25"/><path d="M14.3 17h2.85a.95.95 0 0 0 .94-1.12c-.4-2.25-2.03-3.63-4.39-3.63-.5 0-.96.06-1.4.17a5.6 5.6 0 0 1 1.95 3.43c.07.39.1.77.05 1.15z"/>'},
messages:{f:'<path d="M5.5 3h9A2.5 2.5 0 0 1 17 5.5v6a2.5 2.5 0 0 1-2.5 2.5H9.4l-3.55 2.85A.85.85 0 0 1 4.5 16.2V14A2.25 2.25 0 0 1 3 11.75V5.5A2.5 2.5 0 0 1 5.5 3z"/>'},
reports:{f:'<rect x="3.25" y="9.5" width="3" height="7.5" rx="1"/><rect x="8.5" y="3.5" width="3" height="13.5" rx="1"/><rect x="13.75" y="6.75" width="3" height="10.25" rx="1"/>'},
transport:{m:'<rect x="3.25" y="3" width="13.5" height="12" rx="2.5"/>',c:'<rect x="4.9" y="5" width="10.2" height="4.2" rx="1" fill="#000"/><circle cx="6.9" cy="12.1" r="1" fill="#000"/><circle cx="13.1" cy="12.1" r="1" fill="#000"/>',f2:'<path d="M6.5 15v2M13.5 15v2" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>'},
settings:{m:'<path d="M8.3 2.4h3.4l.5 2.1c.45.2.87.45 1.25.73l2.07-.63 1.7 2.95-1.57 1.47a5.6 5.6 0 0 1 0 1.96l1.57 1.47-1.7 2.95-2.07-.63c-.38.28-.8.53-1.25.73l-.5 2.1H8.3l-.5-2.1a5.4 5.4 0 0 1-1.25-.73l-2.07.63-1.7-2.95 1.57-1.47a5.6 5.6 0 0 1 0-1.96L2.78 7.55l1.7-2.95 2.07.63c.38-.28.8-.53 1.25-.73z"/>',c:'<circle cx="10" cy="10" r="2.4" fill="#000"/>'},
slip:{m:'<path d="M5 2.5h6.4L15.5 6.6V16.5a1 1 0 0 1-1 1h-9.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z"/>',c:'<path d="M10 14.25V9M7.75 11.1 10 8.85l2.25 2.25" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'},
approvals:{m:'<path d="M10 2.25 16.25 4.7v4.85c0 3.85-2.7 6.75-6.25 8.2-3.55-1.45-6.25-4.35-6.25-8.2V4.7z"/>',c:'<path d="m7.4 10 1.85 1.85 3.4-3.6" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'}
};
var mid=0;
window.ASMS_SOLID=function(n){var s=SOLID[n];if(!s)return null;var h='<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">';
  if(s.m){var id='am'+(++mid);h+='<defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20"><g fill="#fff">'+s.m+'</g>'+(s.c||'')+'</mask></defs><rect width="20" height="20" mask="url(#'+id+')"/>';}
  if(s.f)h+=s.f;if(s.f2)h+=s.f2;return h+'</svg>';};
window.ASMS_ICON=function(n){return '<svg viewBox="0 0 20 20" '+S+' aria-hidden="true">'+(P[n]||'')+'</svg>'};
function paintIcons(root){(root||document).querySelectorAll('[data-i]').forEach(function(el){if(!el.firstChild){var n=el.getAttribute('data-i');var solid=el.closest('.nav, .tabbar a.on')&&window.ASMS_SOLID(n);el.innerHTML=solid||window.ASMS_ICON(n);if(!el.classList.contains('ic'))el.classList.add('ic');}});}
window.ASMS_MARK='<svg class="mark" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#fff"/><path d="M14 5.5 21.5 8v5.6c0 4.5-3.1 7.6-7.5 9-4.4-1.4-7.5-4.5-7.5-9V8z" fill="#1A1A1A"/><path d="M10 12.1c1.5-.55 2.9-.4 4 .5 1.1-.9 2.5-1.05 4-.5v5.3c-1.5-.55-2.9-.4-4 .5-1.1-.9-2.5-1.05-4-.5z" fill="#fff"/><path d="M14 12.6v5.3" stroke="#1A1A1A" stroke-width=".9"/></svg>';
document.addEventListener('DOMContentLoaded',function(){
  document.querySelectorAll('[data-mark]').forEach(function(el){el.innerHTML=window.ASMS_MARK});
  paintIcons();
  // popovers
  document.querySelectorAll('[data-pop]').forEach(function(t){t.addEventListener('click',function(e){e.stopPropagation();var p=document.getElementById(t.getAttribute('data-pop'));if(p)p.classList.toggle('open');});});
  document.addEventListener('click',function(e){document.querySelectorAll('.popover.open:not(.pinned)').forEach(function(p){if(!p.contains(e.target))p.classList.remove('open')});});
  // tabs
  document.querySelectorAll('.tabs').forEach(function(g){g.querySelectorAll('.tab').forEach(function(t){t.addEventListener('click',function(){g.querySelectorAll('.tab').forEach(function(x){x.classList.remove('on')});t.classList.add('on')})})});
  // metric tiles
  document.querySelectorAll('.metrics').forEach(function(g){g.querySelectorAll('.metric').forEach(function(t){t.addEventListener('click',function(){g.querySelectorAll('.metric').forEach(function(x){x.classList.remove('on')});t.classList.add('on')})})});
  // index-table selection
  document.querySelectorAll('[data-select-table]').forEach(function(wrap){
    var rows=[].slice.call(wrap.querySelectorAll('tbody tr'));
    function sync(){var n=rows.filter(function(r){return r.classList.contains('sel')}).length;wrap.classList.toggle('has-sel',n>0);
      wrap.querySelectorAll('.sel-n').forEach(function(s){s.textContent=n});
      wrap.querySelectorAll('.head-check').forEach(function(c){c.classList.toggle('on',n===rows.length);c.classList.toggle('mixed',n>0&&n<rows.length)});
      rows.forEach(function(r){var c=r.querySelector('.check');if(c)c.classList.toggle('on',r.classList.contains('sel'))});}
    rows.forEach(function(r){var c=r.querySelector('td.cb');if(c)c.addEventListener('click',function(e){e.stopPropagation();r.classList.toggle('sel');sync()})});
    wrap.querySelectorAll('.head-check').forEach(function(c){c.addEventListener('click',function(){var all=rows.every(function(r){return r.classList.contains('sel')});rows.forEach(function(r){r.classList.toggle('sel',!all)});sync()})});
    sync();
  });
  // checkbox toggles elsewhere
  document.querySelectorAll('[data-toggle-check]').forEach(function(el){el.addEventListener('click',function(){var c=el.querySelector('.check')||el;c.classList.toggle('on');document.dispatchEvent(new CustomEvent('asms:check'))})});
  // segmented controls
  document.querySelectorAll('.seg').forEach(function(g){g.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){g.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');document.dispatchEvent(new CustomEvent('asms:seg',{detail:g}))})})});
});
})();
