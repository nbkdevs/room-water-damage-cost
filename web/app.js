const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = (n) => "$" + Math.round(n).toLocaleString();
const TYPES = [["kitchen", "Kitchen"], ["bathroom", "Bathroom"], ["living_room", "Living / family room"], ["bedroom", "Bedroom"], ["hallway", "Hallway / entry"], ["garage", "Garage / utility"]];
const DEFAULTS = [
  { roomType: "kitchen", areaSqFt: 180, category: 2, drywallTearout: true, cabinetOrVanityAffected: true },
  { roomType: "living_room", areaSqFt: 260, category: 2, drywallTearout: false, cabinetOrVanityAffected: false },
];
let rooms = DEFAULTS.map((r) => ({ ...r }));

function editor() {
  const box = $("rooms");
  box.innerHTML = rooms.length ? rooms.map((r, i) =>
    '<div class="room-row" data-i="' + i + '">' +
    '<label>Room<select data-k="roomType">' + TYPES.map(([v, l]) => '<option value="' + v + '"' + (r.roomType === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></label>" +
    '<label>Area (sq ft)<input type="number" data-k="areaSqFt" value="' + r.areaSqFt + '" min="1" max="10000"></label>' +
    '<label>Water category<select data-k="category">' + [[1, "Cat 1 \u00b7 clean"], [2, "Cat 2 \u00b7 gray"], [3, "Cat 3 \u00b7 black"]].map(([v, l]) => '<option value="' + v + '"' + (Number(r.category) === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></label>" +
    '<button type="button" class="icon-btn" data-del="' + i + '" aria-label="Remove room" title="Remove room" style="align-self:end;margin-bottom:6px">\u00d7</button>' +
    '<div class="opts"><label class="check"><input type="checkbox" data-k="drywallTearout"' + (r.drywallTearout ? " checked" : "") + "> Drywall tear-out</label>" +
    '<label class="check"><input type="checkbox" data-k="cabinetOrVanityAffected"' + (r.cabinetOrVanityAffected ? " checked" : "") + "> Cabinets / vanity affected</label></div>" +
    "</div>"
  ).join("") : '<p class="empty">No rooms yet. Click "+ Add room".</p>';
}

function run() {
  const out = $("results");
  if (!rooms.length) { out.innerHTML = '<p class="empty">Add a room to see a cost range.</p>'; return; }
  let res;
  try {
    res = ToolA.estimateHomeCost(rooms.map((r) => ({
      roomType: r.roomType, areaSqFt: Number(r.areaSqFt), category: Number(r.category),
      drywallTearout: !!r.drywallTearout, cabinetOrVanityAffected: !!r.cabinetOrVanityAffected,
    })));
  } catch (e) {
    out.innerHTML = '<div class="err">' + esc(e.message) + "</div>";
    return;
  }
  const notes = [...new Set(res.rooms.flatMap((r) => r.notes))];
  out.innerHTML =
    '<div class="result-head"><div><div class="lbl">Estimated total range</div><div class="big">' + money(res.totalLow) + " – " + money(res.totalHigh) + "</div></div>" +
    '<span class="badge mid">' + res.rooms.length + " room" + (res.rooms.length === 1 ? "" : "s") + "</span></div>" +
    '<div class="metrics">' +
      '<div class="metric"><strong>' + res.totalAreaSqFt.toLocaleString() + ' sq ft</strong><span>Total affected area</span></div>' +
      '<div class="metric"><strong>' + money(res.rooms.reduce((s, r) => s + r.mitigationLow, 0)) + " – " + money(res.rooms.reduce((s, r) => s + r.mitigationHigh, 0)) + '</strong><span>Extraction &amp; drying</span></div>' +
      '<div class="metric"><strong>~' + res.maxDryingDays + ' days</strong><span>Longest drying time</span></div>' +
    "</div>" +
    '<h3 class="sec">By room</h3>' +
    '<table><thead><tr><th>Room</th><th class="num">Area</th><th class="num">Mitigation</th><th class="num">Rebuild</th><th class="num">Room total</th><th class="num">Drying</th></tr></thead><tbody>' +
    res.rooms.map((r) => "<tr><td>" + esc(r.roomLabel) + '</td><td class="num">' + r.areaSqFt + ' sq ft</td><td class="num">' + money(r.mitigationLow) + " – " + money(r.mitigationHigh) + '</td><td class="num">' + (r.rebuildHigh ? money(r.rebuildLow) + " – " + money(r.rebuildHigh) : "—") + '</td><td class="num"><strong>' + money(r.totalLow) + " – " + money(r.totalHigh) + '</strong></td><td class="num">~' + r.estimatedDryingDays + " d</td></tr>").join("") +
    "</tbody></table>" +
    '<h3 class="sec">Notes</h3><ul class="list">' + notes.map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>" +
    '<p class="disc">' + esc(res.disclaimer) + "</p>";
}

$("rooms").addEventListener("input", (e) => {
  const row = e.target.closest(".room-row");
  if (!row || row.dataset.i === undefined || !e.target.dataset.k) return;
  const r = rooms[Number(row.dataset.i)];
  r[e.target.dataset.k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
  run();
});
$("rooms").addEventListener("change", (e) => {
  if (e.target.tagName === "SELECT" || e.target.type === "checkbox") e.target.dispatchEvent(new Event("input", { bubbles: true }));
});
$("rooms").addEventListener("click", (e) => {
  const d = e.target.dataset.del;
  if (d === undefined) return;
  rooms.splice(Number(d), 1);
  editor();
  run();
});
$("addRoom").addEventListener("click", () => {
  rooms.push({ roomType: "bedroom", areaSqFt: 140, category: 1, drywallTearout: false, cabinetOrVanityAffected: false });
  editor();
  run();
});
$("clearRooms").addEventListener("click", () => { rooms = []; editor(); run(); });
editor();
run();
