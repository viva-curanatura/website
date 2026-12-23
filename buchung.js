/* Buchungsfenster viva curanatura. Behandlungen, Texte und Preise hier und in HealthAdvisor gleich halten. */
(() => {
  const BOOK = 'https://app.healthadvisor.ch/bookings/d286478f6e2541789350f9fba63adbac';
  const BASE = BOOK + '?linkId=';
  /* true: eigene Liste mit Schritten. false: direkt die Behandlungsliste von HealthAdvisor. */
  const EIGENE_LISTE = true;
  /* HealthAdvisor zeigt die gewählte Behandlung nochmals zum Antippen, darum «Klicke auf deine Behandlung». Sobald der HealthAdvisor-Support
     die Vorauswahl aktiviert hat (disablePreSelection: false), genügt hier «Wähle Datum und Uhrzeit». */
  const TITEL_ZWEI = 'Klicke auf deine Behandlung und wähle danach Datum und Uhrzeit';
  const GROUPS = [
    ['Kennenlernen', [
      ['erst', 'Kostenloses Erstgespräch', 'Telefonisch und unverbindlich.', '15 Min.', 'kostenlos', '1bbb8d97-b536-4949-8612-8e64f0cb0201'],
    ]],
    ['Naturheilkunde', [
      ['ten', 'Naturheilkunde TEN, Ersttermin', 'Ausführliches Gespräch zu deinen Beschwerden und deiner Vorgeschichte, danach die Behandlung.', '90 Min.', 'CHF 216', '4035dbb5-f1a7-4fab-b01c-82da4a69ed1b'],
      ['frauen', 'Naturheilkunde für Frauen, Ersttermin', 'Bei PMS, Zyklusbeschwerden und in den Wechseljahren.', '90 Min.', 'CHF 216', 'dc3b478b-aa29-42de-b494-e31ed496904c'],
      ['folge', 'Naturheilkunde, Folgetermin', 'Wir besprechen den Verlauf und passen die Behandlung an.', '60 Min.', 'CHF 144', '1bca0554-49e4-4682-ae7b-4e884f5a76e7'],
    ]],
    ['Massage und manuelle Therapie', [
      ['massage', 'Medizinische Massage', 'Bei Verspannungen und muskulären Beschwerden.', '60 Min.', 'CHF 144', 'e7dfabe1-69d4-4b75-88b4-516ee2ea85d5'],
      ['manuell', 'Manuelle Therapie', 'Je nach Bedarf mit Schröpfen, Wickel und weiteren manuellen Verfahren.', '60 Min.', 'CHF 144', '824243f6-c235-4066-bb8d-3ed7db30995b'],
      ['fuss', 'Fussreflexzonen-Therapie', 'Gezielte Behandlung der Reflexzonen am Fuss.', '60 Min.', 'CHF 144', 'c31111ba-0081-4404-857f-9ed4987e396e'],
    ]],
  ];
  const ALL = Object.fromEntries(GROUPS.flatMap(([, items]) => items.map(i => [i[0], i])));

  const list = GROUPS.map(([title, items]) => `<p class="vb-grp">${title}</p><div class="vb-opts">${items.map(([key, name, text, time, price]) =>
    `<button class="vb-opt" type="button" data-key="${key}"><b>${name}</b><i>${time}<br>${price}</i><span>${text}</span></button>`).join('')}</div>`).join('');

  const markup = `<ol class="vb-steps">
<li class="vb-step"><span class="vb-num" aria-hidden="true">1</span><h3>Wähle deine Behandlung</h3>
<div class="vb-list">${list}</div>
<div class="vb-done" hidden><div><b></b><span></span></div><button type="button">Ändern</button></div></li>
<li class="vb-step vb-off"><span class="vb-num" aria-hidden="true">2</span><h3 tabindex="-1">${TITEL_ZWEI}</h3>
<div class="vb-cal" hidden><div class="vb-frame"><p>Der Kalender wird geladen.</p></div>
<p class="vb-small">Kalender und Formular laufen über HealthAdvisor, diese Website speichert keine Angaben davon. Kalender nicht sichtbar? <a target="_blank" rel="noopener">In neuem Fenster öffnen</a></p></div></li></ol>`;

  function mountSimple(root) {
    root.classList.add('vb', 'vb-simple');
    root.innerHTML = '<div class="vb-frame"><p>Der Kalender wird geladen.</p></div>';
    const frame = document.createElement('iframe');
    frame.title = 'Online-Terminbuchung über HealthAdvisor';
    frame.src = BOOK;
    frame.addEventListener('load', () => { root.querySelector('p').hidden = true; });
    root.firstElementChild.append(frame);
    return () => {};
  }

  function mount(root) {
    if (!EIGENE_LISTE) return mountSimple(root);
    root.classList.add('vb');
    root.innerHTML = markup;
    const q = s => root.querySelector(s);
    const [one, two] = root.querySelectorAll('.vb-step');
    const show = item => {
      q('.vb-list').hidden = !!item;
      q('.vb-done').hidden = !item;
      q('.vb-cal').hidden = !item;
      two.classList.toggle('vb-off', !item);
      one.querySelector('.vb-num').textContent = item ? '✓' : '1';
      q('.vb-frame iframe')?.remove();
      if (!item) return;
      const [, name, , time, price, link] = item;
      q('.vb-done b').textContent = name;
      q('.vb-done span').textContent = `${time}, ${price}`;
      q('.vb-small a').href = BASE + link;
      const frame = document.createElement('iframe');
      frame.title = `Freie Termine für ${name}, Buchung über HealthAdvisor`;
      frame.src = BASE + link;
      q('.vb-frame p').hidden = false;
      frame.addEventListener('load', () => { q('.vb-frame p').hidden = true; });
      q('.vb-frame').append(frame);
    };
    q('.vb-list').addEventListener('click', e => {
      const opt = e.target.closest('.vb-opt');
      if (!opt) return;
      show(ALL[opt.dataset.key]);
      root.dispatchEvent(new Event('vb-step'));
      two.querySelector('h3').focus({ preventScroll: true });
    });
    q('.vb-done button').addEventListener('click', () => {
      show(null);
      root.dispatchEvent(new Event('vb-step'));
      q('.vb-opt').focus({ preventScroll: true });
    });
    return show;
  }

  const inline = document.querySelector('[data-buchung]');
  if (inline) {
    const show = mount(inline);
    inline.addEventListener('vb-step', () => { if (inline.getBoundingClientRect().top < 0) inline.scrollIntoView(); });
    onLink((key) => { show(ALL[key] || null); inline.scrollIntoView(); });
    return;
  }

  let dialog, showInDialog;
  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'vb-dialog';
    dialog.setAttribute('aria-labelledby', 'vb-title');
    dialog.innerHTML = '<div class="vb-head"><h2 id="vb-title" tabindex="-1" autofocus>Termin buchen</h2><button type="button">Schliessen</button></div><div></div>';
    document.body.append(dialog);
    showInDialog = mount(dialog.lastElementChild);
    dialog.lastElementChild.addEventListener('vb-step', () => { dialog.scrollTop = 0; });
    dialog.querySelector('.vb-head button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }
  if (typeof HTMLDialogElement === 'function') onLink((key) => {
    if (!dialog) build();
    showInDialog(ALL[key] || null);
    dialog.showModal();
    dialog.scrollTop = 0;
  });

  /* Alle Links auf /online-buchung öffnen das Fenster. Ohne JavaScript führen sie normal auf die Buchungsseite. */
  function onLink(open) {
    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href="/online-buchung"], a[href="online-buchung.html"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      a.closest('details.menu')?.removeAttribute('open');
      open(a.dataset.b);
    });
  }
})();
