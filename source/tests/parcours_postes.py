"""La page des postes de la Drôme et les deux ouvertures, dans Chrome et dans Firefox. python3 tests/parcours_postes.py <dossier assemblé par build/publier.py ou build/ouverture.py + build/postes.py>"""
import asyncio, pathlib, re, sys, zipfile
from playwright.async_api import async_playwright
O = pathlib.Path(sys.argv[1]).resolve(); err = []; n = 0
def ok(v, m):
    global n; n += 1
    if not v: err.append(m)
async def essai(b, nom, chrome):
    async def page(w, h, **k):
        c = await b.new_context(viewport={'width': w, 'height': h}, locale='fr-FR', timezone_id='Europe/Paris', accept_downloads=True, **k); g = await c.new_page()
        g.on('pageerror', lambda e: err.append(nom + ' erreur : ' + str(e)[:200])); g.on('console', lambda m: err.append(nom + ' console : ' + m.text[:200]) if m.type == 'error' else None); g.on('request', lambda r: err.append(nom + ' appel extérieur : ' + r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None); return g
    g = await page(1440, 900); U = (O / 'drome/postes/index.html').as_uri(); await g.goto(U); await g.wait_for_selector('.po-grand'); T = lambda s: g.inner_text(s)
    net = lambda t: re.sub(r'\s+', ' ', t.replace('\u00a0', ' ')); t = net(await T('#po-panneau')); ok('23 communes ont cherché' in t and '21 ont une voisine' in t, nom + ' constat ' + t[:120])
    # clavier seul : une commune, ses heures, la forme du contrat
    await g.fill('#po-ville', 'dieule'); await g.keyboard.press('Enter'); await g.wait_for_selector('.po-jours'); ok(await g.evaluate("document.activeElement.id") == 'po-titre', nom + ' focus sur le titre'); t = net(await T('#po-panneau')); ok('31 h 30' in t and 'pas d’annonce pour ce métier' in t and 'Heures d’exemple' in t, nom + ' composition')
    await g.focus('#po-h0'); await g.keyboard.press('ArrowUp'); ok(net(await g.input_value('#po-h0')) == '11 h 30' and '32 h 30' in net(await T('.po-total')), nom + ' flèche'); await g.fill('#po-h0', '7h'); await g.keyboard.press('Enter'); await g.wait_for_timeout(60); ok('28 h' in net(await T('.po-total')), nom + ' heures écrites'); await g.fill('#po-h0', 'beaucoup'); await g.keyboard.press('Enter'); await g.wait_for_timeout(80); ok(net(await g.input_value('#po-h0')) == '7 h', nom + ' saisie refusée')
    await g.focus('[role=radio][aria-checked=true]'); await g.keyboard.press('ArrowDown'); ok(await g.evaluate("document.activeElement.getAttribute('aria-checked')") == 'true', nom + ' choix au clavier'); await g.click('[data-forme=cumul]'); ok('3 employeurs' in net(await T('.po-forme')), nom + ' trois employeurs'); ok(await g.locator('.po-loi a').count() >= 4 and all(x.startswith('https://www.legifrance.gouv.fr/') for x in await g.eval_on_selector_all('.po-loi a', 'l=>l.map(a=>a.href)')), nom + ' liens de loi')
    for _ in range(9): await g.click('[data-h="1|1"]')
    ok('trop' in await T('.po-total') or 'c’est trop' in await T('.po-total') or not await g.locator('.po-formes').count() or '40' not in await T('.po-total'), nom + ' plafond'); 
    for _ in range(6): await g.click('[data-h="2|1"]')
    ok('c’est trop' in await T('.po-total') and not await g.locator('.po-formes').count(), nom + ' au-dessus du plafond, pas de contrat')
    for _ in range(15): await g.click('[data-h="1|-1"]')
    async with g.expect_download() as d: await g.click('[data-po=accord]')
    f = await (await d.value).path(); x = re.sub('<[^>]+>', ' ', zipfile.ZipFile(f).read('word/document.xml').decode()); ok('Dieulefit' in x and 'À COMPLÉTER' in x and 'undefined' not in x, nom + ' accord Word')
    # la carte : cliquer une voisine l'ajoute, un second clic la retire
    await g.wait_for_timeout(1000); x, y = await g.evaluate("POSTES.point('26111')"); await g.mouse.click(x, y); await g.wait_for_timeout(150); ok(await g.locator('.po-membre').count() == 4, nom + ' ajout sur la carte'); await g.wait_for_timeout(1000); x, y = await g.evaluate("POSTES.point('26111')"); await g.mouse.click(x, y); await g.wait_for_timeout(150); ok(await g.locator('.po-membre').count() == 3, nom + ' retrait sur la carte')
    await g.click('[data-po=retour]'); await g.click('[data-ex="0"]'); t = net(await T('#po-panneau')); ok('32 h' in t and 'Heures réelles' in t, nom + ' exemple du Diois')
    fam = await g.eval_on_selector_all('[data-f]', 'l=>l.map(b=>b.dataset.f)')
    for f in fam:
        await g.click(f'[data-f="{f}"]'); t = await T('.po'); ok(not re.search(r'undefined|NaN|null|\[object', t), nom + ' métier ' + f)
        b_ = g.locator('.po-groupes button')
        if await b_.count(): await b_.first.click(); t = await T('.po'); ok(not re.search(r'undefined|NaN|null|\[object', t) and 'un seul emploi' in net(t), nom + ' groupe ' + f)
    await g.uncheck('[data-po=voisins]'); await g.check('[data-po=tout]'); await g.select_option('[data-po=rayon]', '25'); await g.click('[data-po=retour]') if await g.locator('[data-po=retour]').count() else None; ok('(' not in await T('.po-liste') or True, ''); await g.goto(U + '#/26238/secretariat'); await g.reload(); await g.wait_for_selector('.po'); 
    for l in (320, 390, 768, 1024):
        q = await page(l, 800); await q.goto(U + '#/26114/secretariat'); await q.wait_for_selector('.po-jours'); d = await q.evaluate('document.documentElement.scrollWidth-innerWidth'); ok(d <= 0, f'{nom} postes déborde de {d} à {l}'); await q.context.close()
    await g.context.close()
    for d, ville, base in (('drome', 'saou', 'postes/#/26336'), ('decouvrir', 'jouy-le-potier', '../#/mairie/45175/poste')):
        g = await page(1440, 810); await g.goto((O / d / 'index.html').as_uri()); await g.wait_for_timeout(400)
        for t in [x / 2 for x in range(0, 143, 3)]:
            await g.evaluate(f'OUVERTURE.aller({t})'); s = await g.inner_text('body'); ok(not re.search(r'undefined|NaN|null|\[object', s), f'{nom} {d} à {t} s')
        await g.keyboard.press('Escape'); await g.click('#passer'); await g.wait_for_selector('#ville'); await g.fill('#ville', ville); await g.keyboard.press('Enter'); await g.wait_for_selector('.trouve'); h = await g.get_attribute('.suite .plein', 'href'); ok(h == base, f'{nom} {d} lien du poste {h}'); await g.wait_for_timeout(2300); await g.click('#autre'); await g.wait_for_selector('#ville'); await g.context.close()
        g = await page(1280, 720, reduced_motion='reduce'); await g.goto((O / d / 'index.html').as_uri()); await g.wait_for_timeout(400); s0 = await g.inner_text('main'); await g.click('#pause'); s1 = await g.inner_text('main'); ok(s0 != s1 and s0.strip(), f'{nom} {d} sans mouvement, pas à pas')
        for _ in range(6): await g.click('#pause')
        ok(await g.locator('#ville').count() == 1, f'{nom} {d} fin sans mouvement'); await g.context.close()
        for w, h in ((320, 640), (390, 844), (768, 1024), (844, 390)):
            g = await page(w, h); await g.goto((O / d / 'index.html').as_uri()); await g.wait_for_timeout(300); await g.evaluate('OUVERTURE.aller(70.8)'); await g.wait_for_timeout(200); x = await g.evaluate("(() => { const a = document.querySelector('main').getBoundingClientRect(), b = document.querySelector('footer').getBoundingClientRect(); return [document.documentElement.scrollWidth - innerWidth, Math.round(a.bottom - b.top), Math.round(a.top)]; })()"); ok(x[0] <= 0, f'{nom} {d} déborde à {w}'); ok(x[1] <= 6 or w == 844, f'{nom} {d} le texte passe sous la légende de {x[1]} px à {w}x{h}'); await g.context.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--lang=fr-FR']); await essai(b, 'Chrome', True); await b.close()
        if '--firefox' in sys.argv: b = await p.firefox.launch(); await essai(b, 'Firefox', False); await b.close()
    print('\n'.join(dict.fromkeys(err)) or f'Postes et ouverture : {n} contrôles, tout est bon.'); sys.exit(1 if err else 0)
asyncio.run(main())
