// onboarding by DOM clicks (prepared, not under test), then report the screen
module.exports = async function onboard(page) {
  const clickSel = async (sel) => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw Error('missing ' + s); e.click(); }, sel); await page.waitForTimeout(500); };
  await clickSel('#b-new'); await clickSel('#b-c1');
  await clickSel('button[data-origin="Tucson, Arizona"]');
  await clickSel('button[data-v]');
  for (let i = 0; i < 5; i++) await page.evaluate(k => { const els = [...document.querySelectorAll('.itempick')]; els[k].click(); }, i).then(() => page.waitForTimeout(200));
  await clickSel('#b-go');
  await clickSel('#b-name-go');
  await page.waitForTimeout(1500);
};
