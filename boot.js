/* =====================================================================
   Jipbo prototype: start-up. Loads the cook data (the stand-in for the
   backend) and then shows the page for the current address.
   ===================================================================== */
fetch('data/cooks.json')
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .then(j => { COOKS = j.cooks; route(); })
  .catch(e => {
    $('#app').innerHTML = `<section class="wrap sec top"><h1 class="h1">Could not load the cooks</h1><p class="meta" style="margin-top:6px">data/cooks.json did not load (${esc(e.message)}).</p></section>`;
    renderChrome();
  });
