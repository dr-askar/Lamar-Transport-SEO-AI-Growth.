/*!
 * Lamar Preisrechner – price engine (JS), v2 (CHECK24-style model).
 *
 * Mirror of includes/class-engine.php. Both must produce identical results;
 * tests/cases.json is run against both (tests/run-node.js, tests/run-php.php).
 * Money is computed in integer cents with one shared rounding function (rnd)
 * so JS and PHP never disagree on floating point edge cases.
 *
 * Model per mode (all numbers come from `prices`, editable in wp-admin):
 *  - every € price is scaled by Preisniveau first: eff = rnd(cents * pct / 100)
 *  - line amount = rnd(qty * eff); lines with amount 0 are not listed
 *  - total = max(subtotal, Mindestpreis); Anzahlung = rnd(total_eur * % / 100)
 */
(function (root, factory) {
	if (typeof module === 'object' && module.exports) {
		module.exports = factory();
	} else {
		root.LamarEngine = factory();
	}
})(typeof self !== 'undefined' ? self : this, function () {
	'use strict';

	var NOTE_EXTRA = 'zzgl. Positionen nach Absprache';
	var NOTE_PACKING = 'Verpackungsmaterial wird nach Verbrauch berechnet und ist nicht in der Schätzung enthalten.';
	var NOTE_ANFAHRT = 'Die Anfahrt berechnen wir nach Absprache.';
	var NUM_RE = /^\d+(\.\d+)?$/;
	var CLASSES = ['large', 'medium', 'small'];
	var CLASS_LABEL = { large: 'Große Möbelstücke', medium: 'Mittelgroße Möbelstücke', small: 'Kleine Möbelstücke' };
	var CLASS_SHORT = { large: 'große', medium: 'mittelgroße', small: 'kleine' };
	var INCOMPLETE_TEXT = {
		umzug: 'Bitte wählen Sie Ihr Umzugsgut (Möbel, Kartons) aus.',
		transport: 'Bitte geben Sie an, was wir transportieren sollen.',
		entruempelung: 'Bitte geben Sie die Wohnfläche oder die Menge in m³ an.',
		klavier: 'Bitte wählen Sie die Art des Instruments.'
	};

	/** Round half up, identical to Engine::rnd() in PHP. */
	function rnd(x) {
		return Math.floor(x + 0.5 + 1e-7);
	}

	function round2(x) {
		return rnd(x * 100) / 100;
	}

	function isEmpty(v) {
		return v === null || v === undefined || v === '';
	}

	/** Non-negative number from user input ("3,5" accepted); anything else = 0. */
	function num(v) {
		if (typeof v === 'number') {
			return isFinite(v) && v > 0 ? v : 0;
		}
		if (typeof v !== 'string') {
			return 0;
		}
		var s = v.trim().replace(',', '.');
		return NUM_RE.test(s) ? parseFloat(s) : 0;
	}

	/** true / false / null (not answered). */
	function bool(v) {
		if (v === true || v === 1 || v === '1' || v === 'ja' || v === 'true') {
			return true;
		}
		if (v === false || v === 0 || v === '0' || v === 'nein' || v === 'false') {
			return false;
		}
		return null;
	}

	function str(v) {
		if (typeof v === 'string') {
			return v.trim();
		}
		if (typeof v === 'number') {
			return String(v);
		}
		return '';
	}

	/**
	 * Result label: a per-mode setting (<mode>_result_label, e.g. klavier_result_label)
	 * wins when it is set to "ca." or "ab"; otherwise the global result_label.
	 */
	function resultLabel(settings, modeId) {
		var own = settings[modeId + '_result_label'];
		if (own === 'ab' || own === 'ca.') {
			return own;
		}
		return settings.result_label === 'ab' ? 'ab' : 'ca.';
	}

	function formatInt(n) {
		var s = String(Math.abs(n));
		var out = '';
		while (s.length > 3) {
			out = '.' + s.slice(-3) + out;
			s = s.slice(0, -3);
		}
		return (n < 0 ? '-' : '') + s + out;
	}

	function formatCents(c) {
		var euros = Math.floor(c / 100);
		var cents = String(c % 100);
		return formatInt(euros) + ',' + (cents.length < 2 ? '0' + cents : cents);
	}

	/** German number with up to 2 decimals: 1234.5 -> "1.234,5". */
	function fmtNum(n) {
		var c = rnd(n * 100);
		var i = Math.floor(c / 100);
		var f = c % 100;
		var s = formatInt(i);
		if (f) {
			s += ',' + (f < 10 ? '0' + f : String(f)).replace(/0$/, '');
		}
		return s;
	}

	function plural(n, one, many) {
		return fmtNum(n) + ' ' + (n === 1 ? one : many);
	}

	/**
	 * @param {object} schema   full schema.json (or the trimmed frontend copy)
	 * @param {string} modeId   umzug | transport | entruempelung | klavier
	 * @param {object} inputs   field id => raw value (+ anfahrt_km, computed from the depot PLZ)
	 * @param {object} prices   price key => number|null
	 * @param {object} settings setting key => value
	 */
	function calculate(schema, modeId, inputs, prices, settings) {
		var mode = schema.modes[modeId];
		if (!mode) {
			throw new Error('unknown mode ' + modeId);
		}
		inputs = inputs || {};
		prices = prices || {};
		settings = settings || {};
		var fields = {};
		mode.sections.forEach(function (sec) {
			sec.fields.forEach(function (f) {
				fields[f.id] = f;
			});
		});

		function setting(key) {
			if (!isEmpty(settings[key])) {
				return settings[key];
			}
			var def = schema.settings && schema.settings[key];
			return def && def['default'] !== undefined ? def['default'] : null;
		}
		function raw(id) {
			var v = inputs[id];
			if (isEmpty(v) && fields[id] && fields[id]['default'] !== undefined) {
				return fields[id]['default'];
			}
			return v;
		}
		function n(id) {
			return num(raw(id));
		}
		function yes(id) {
			return bool(raw(id)) === true;
		}
		function selectVal(id) {
			var v = raw(id);
			return isEmpty(v) || (typeof v !== 'string' && typeof v !== 'number') ? null : String(v);
		}
		/** Non-money value (m³, minutes, persons …): null when empty. */
		function pnum(key) {
			var v = prices[key];
			if (isEmpty(v)) {
				return null;
			}
			return typeof v === 'number' ? num(v) : num(String(v));
		}
		function pnum0(key) {
			var v = pnum(key);
			return v === null ? 0 : v;
		}
		function persons(key) {
			return Math.floor(pnum0(key));
		}

		var pct = num(typeof setting('preisniveau_percent') === 'number' ? setting('preisniveau_percent') : String(setting('preisniveau_percent') || ''));
		if (!(pct > 0)) {
			pct = 100;
		}
		var speed = num(typeof setting('avg_speed_kmh') === 'number' ? setting('avg_speed_kmh') : String(setting('avg_speed_kmh') || ''));
		if (!(speed > 0)) {
			speed = 60;
		}

		var lines = [];
		var missing = [];
		var notes = [];
		var meta = [];
		var incomplete = [];
		var whole = [];
		var volume = null;
		var crew = null;
		var boxInfo = null;

		function note(t) {
			if (notes.indexOf(t) === -1) {
				notes.push(t);
			}
		}

		/** Price in cents incl. Preisniveau, or null (= not set). */
		function priceCents(key) {
			var v = prices[key];
			if (isEmpty(v)) {
				return null;
			}
			var base = rnd((typeof v === 'number' ? num(v) : num(String(v))) * 100);
			return rnd((base * pct) / 100);
		}

		/** One line. qtyText null = flat price ("pauschal"). */
		function add(id, key, qty, qtyText, label) {
			if (!(qty > 0)) {
				return;
			}
			var cents = priceCents(key);
			var amount = cents === null ? null : rnd(qty * cents);
			if (amount === 0) {
				return;
			}
			if (cents === null) {
				missing.push(key);
			}
			lines.push({
				id: id,
				key: key,
				label: label,
				qty: qty,
				detail: qtyText === null ? 'pauschal' : qtyText + ' × ' + (cents === null ? '–' : formatCents(cents) + ' €'),
				price_cents: cents,
				amount_cents: amount
			});
		}

		/** Floors that are surcharged: none with lift, else from floor `from` on (from >= 1). */
		function floors(floorId, liftId, fromKey) {
			if (yes(liftId)) {
				return 0;
			}
			var from = Math.max(1, Math.floor(pnum(fromKey) === null ? 1 : pnum(fromKey)));
			return Math.max(0, Math.floor(n(floorId)) - from + 1);
		}

		function floorText(f) {
			return f === 1 ? '1 Etage' : f + ' Etagen';
		}

		function anfahrt() {
			if (isEmpty(inputs.anfahrt_km)) {
				note(NOTE_ANFAHRT);
				return;
			}
			var km = num(inputs.anfahrt_km);
			add('anfahrt', modeId + '_anfahrt_km', km, fmtNum(km) + ' km', 'Anfahrt');
		}

		function driving(drivers, helpers) {
			var km = n('distance_km');
			add('transport', modeId + '_transport_km', km, fmtNum(km) + ' km', 'Transportstrecke');
			var h = round2(km / speed);
			add('driver_time', modeId + '_driver_hour', h * drivers, fmtNum(h) + ' h × ' + drivers + ' Fahrer', 'Fahrtzeit Fahrer');
			add('helper_time', modeId + '_helper_hour', h * helpers, fmtNum(h) + ' h × ' + helpers + ' Helfer', 'Fahrtzeit Helfer');
		}

		/**
		 * Ab-/Aufbau per piece (Umzug and Möbeltransport): count of each asm_* field × € per piece,
		 * for Abbau and/or Aufbau as chosen in asm_scope (both | dismantle | assemble).
		 */
		function assembly() {
			var scope = selectVal('asm_scope');
			[
				['dismantle', 'Möbelabbau'],
				['assemble', 'Möbelaufbau']
			].forEach(function (s) {
				if ((scope === 'dismantle' || scope === 'assemble') && scope !== s[0]) {
					return;
				}
				mode.sections.forEach(function (sec) {
					sec.fields.forEach(function (f) {
						if (!f.assembly) {
							return;
						}
						var c = n(f.id);
						add(s[0] + '_' + f.assembly, modeId + '_' + s[0] + '_' + f.assembly, c, plural(c, 'Stück', 'Stück'), s[1] + ': ' + f.label.de);
					});
				});
			});
		}

		function crewText(c) {
			return 'Team: ' + c.drivers + ' Fahrer + ' + c.helpers + ' Helfer';
		}

		/* ------------------------------------------------------------ modes */

		if (modeId === 'umzug') {
			var furniture = 0;
			mode.sections.forEach(function (sec) {
				sec.fields.forEach(function (f) {
					if (f.volume_key) {
						furniture += n(f.id) * pnum0(f.volume_key);
					} else if (f.volume_direct) {
						furniture += n(f.id);
					}
				});
			});
			furniture = round2(furniture);
			var boxes = n('boxes_count');
			var estimate = Math.max(0, Math.ceil((furniture * pnum0('umzug_boxes_per_10m3')) / 10 - 1e-9));
			var estimated = false;
			if (!(boxes > 0)) {
				boxes = estimate;
				estimated = boxes > 0;
			}
			boxInfo = { count: boxes, estimate: estimate };
			volume = round2(furniture + boxes * pnum0('umzug_vol_box'));
			if (!(volume > 0)) {
				incomplete.push('volume');
			}
			var last = null;
			for (var t = 1; t <= 4; t++) {
				var d = persons('umzug_tier' + t + '_drivers');
				var hp = persons('umzug_tier' + t + '_helpers');
				if (d + hp === 0) {
					continue;
				}
				last = { drivers: d, helpers: hp };
				var max = pnum('umzug_tier' + t + '_max_m3');
				if (max === null || volume <= max) {
					crew = last;
					break;
				}
			}
			crew = crew || last || { drivers: 0, helpers: 0 };

			anfahrt();
			driving(crew.drivers, crew.helpers);
			[
				['load', 'from', 'Auszugsort'],
				['unload', 'to', 'Einzugsort']
			].forEach(function (s) {
				var side = s[0];
				var at = s[1];
				add(side, 'umzug_' + side + '_m3', volume, fmtNum(volume) + ' m³', side === 'load' ? 'Beladen am Auszugsort' : 'Entladen am Einzugsort');
				var fl = floors(at + '_floor', at + '_lift', 'umzug_' + side + '_floor_from');
				add(side + '_floor', 'umzug_' + side + '_floor', fl, floorText(fl), 'Etagen-Aufschlag ' + s[2]);
				var free = pnum0('umzug_' + side + '_walk_free_m');
				var step = pnum('umzug_' + side + '_walk_step_m');
				step = step === null || step < 1 ? 10 : step;
				var steps = Math.ceil(Math.max(0, n(at + '_parking_m') - free) / step - 1e-9);
				add(side + '_walk', 'umzug_' + side + '_walk_m3', volume * steps, fmtNum(volume) + ' m³ × ' + steps + ' × ' + fmtNum(step) + ' m', 'Laufweg-Aufschlag ' + s[2]);
			});
			if (yes('pack_service')) {
				add('pack', 'umzug_pack_box', boxes, fmtNum(boxes) + (boxes === 1 ? ' Karton' : ' Kartons'), 'Einpackservice');
			}
			var unpackH = Math.ceil(n('unpack_hours') - 1e-9);
			add('unpack', 'umzug_unpack_hour', unpackH, plural(unpackH, 'Stunde', 'Stunden'), 'Auspackservice');
			assembly();
			if (yes('kitchen_dismantle')) {
				add('kitchen_dismantle', 'umzug_kitchen_dismantle', 1, null, 'Küchenabbau');
			}
			if (yes('kitchen_assemble')) {
				add('kitchen_assemble', 'umzug_kitchen_assemble', 1, null, 'Küchenaufbau');
			}
			var drillH = Math.ceil(n('drill_hours') - 1e-9);
			add('drill', 'umzug_drill_hour', drillH, plural(drillH, 'Stunde', 'Stunden'), 'Bohr- und Dübelarbeiten');
			if (yes('washer_connect')) {
				add('washer', 'umzug_washer_connect', 1, null, 'Waschmaschinenanschluss');
			}
			if (yes('piano')) {
				add('piano', 'umzug_piano', 1, null, 'Klaviertransport');
			}
			var disp = n('disposal_m3');
			add('disposal', 'umzug_disposal_m3', disp, fmtNum(disp) + ' m³', 'Möbelentsorgung');
			if (yes('overnight')) {
				var team = crew.drivers + crew.helpers;
				add('overnight', 'umzug_overnight_person', team, plural(team, 'Person', 'Personen'), 'Übernachtung');
			}
			meta.push('Umzugsvolumen: ca. ' + fmtNum(volume) + ' m³');
			if (boxes > 0) {
				meta.push((estimated ? 'davon ca. ' : 'davon ') + fmtNum(boxes) + ' Umzugskartons' + (estimated ? ' (geschätzt)' : ''));
			}
			meta.push(crewText(crew));
			note(NOTE_PACKING);
		} else if (modeId === 'transport') {
			var counts = { large: 0, medium: 0, small: 0 };
			mode.sections.forEach(function (sec) {
				sec.fields.forEach(function (f) {
					if (!f.size_class) {
						return;
					}
					var c = n(f.id);
					var cls = setting(f.class_setting);
					if (CLASSES.indexOf(cls) === -1) {
						cls = f.size_class;
					}
					counts[cls] += c;
				});
			});
			if (!(counts.large + counts.medium + counts.small > 0)) {
				incomplete.push('items');
			}
			crew = { drivers: persons('transport_drivers'), helpers: persons('transport_helpers') };
			anfahrt();
			driving(crew.drivers, crew.helpers);
			CLASSES.forEach(function (cls) {
				add('pieces_' + cls, 'transport_' + cls + '_piece', counts[cls], plural(counts[cls], 'Stück', 'Stück'), CLASS_LABEL[cls]);
			});
			[
				['from', 'Abholung'],
				['to', 'Lieferung']
			].forEach(function (a) {
				var fl = floors(a[0] + '_floor', a[0] + '_lift', 'transport_floor_from');
				CLASSES.forEach(function (cls) {
					add('floor_' + a[0] + '_' + cls, 'transport_' + cls + '_floor', counts[cls] * fl, fmtNum(counts[cls]) + ' Stück × ' + floorText(fl), 'Etagen-Aufschlag ' + CLASS_SHORT[cls] + ' Möbelstücke – ' + a[1]);
				});
			});
			assembly();
			if (yes('washer_connect')) {
				add('washer', 'transport_washer_connect', 1, null, 'Waschmaschinenanschluss');
			}
			var parts = [];
			CLASSES.forEach(function (cls) {
				if (counts[cls] > 0) {
					parts.push(fmtNum(counts[cls]) + ' ' + { large: 'groß', medium: 'mittelgroß', small: 'klein' }[cls]);
				}
			});
			if (parts.length) {
				meta.push('Möbelstücke: ' + parts.join(', '));
			}
			meta.push(crewText(crew));
			note(NOTE_PACKING);
		} else if (modeId === 'entruempelung') {
			var m3 = n('volume_m3');
			var main = m3 > 0 ? m3 : round2(n('site_size_m2') * pnum0('entruempelung_m3_per_m2'));
			var keller = n('keller_m3');
			var dach = n('dachboden_m3');
			volume = round2(main + keller + dach);
			if (!(volume > 0)) {
				incomplete.push('volume');
			}
			anfahrt();
			var messie = yes('messie');
			add('clear', messie ? 'entruempelung_messie_m3' : 'entruempelung_m3', volume, fmtNum(volume) + ' m³', messie ? 'Räumung Messiwohnung' : 'Räumung und Entsorgung');
			var efl = floors('site_floor', 'site_lift', 'entruempelung_floor_from');
			add('floor', 'entruempelung_floor_m3', main * efl, fmtNum(main) + ' m³ × ' + floorText(efl), 'Etagen-Aufschlag');
			add('keller', 'entruempelung_keller_m3', keller, fmtNum(keller) + ' m³', 'Aufschlag Keller');
			add('dachboden', 'entruempelung_dachboden_m3', dach, fmtNum(dach) + ' m³', 'Aufschlag Dachboden');
			meta.push('Räumgut: ca. ' + fmtNum(volume) + ' m³' + (m3 > 0 || !(main > 0) ? '' : ' (aus ' + fmtNum(n('site_size_m2')) + ' m² Wohnfläche geschätzt)'));
		} else if (modeId === 'klavier') {
			var type = selectVal('instrument');
			var opt = null;
			(fields.instrument ? fields.instrument.options : []).forEach(function (o) {
				if (String(o.value) === type) {
					opt = o;
				}
			});
			if (!opt) {
				incomplete.push('instrument');
				crew = { drivers: 0, helpers: 0 };
			} else {
				var p = persons('klavier_' + type + '_persons');
				crew = { drivers: p > 0 ? 1 : 0, helpers: Math.max(0, p - 1) };
				add('instrument', 'klavier_' + type + '_base', 1, null, opt.label.de);
				[
					['from', 'Abholung'],
					['to', 'Lieferung']
				].forEach(function (a) {
					var fl = floors(a[0] + '_floor', a[0] + '_lift', 'klavier_floor_from');
					add('floor_' + a[0], 'klavier_' + type + '_floor', fl, floorText(fl), 'Etagen-Aufschlag ' + a[1]);
				});
				anfahrt();
				driving(crew.drivers, crew.helpers);
				meta.push(crewText(crew));
			}
		}

		// Fields that only add a note ("zzgl. Positionen nach Absprache") or make the whole result "auf Anfrage".
		mode.sections.forEach(function (sec) {
			sec.fields.forEach(function (f) {
				if (!f.on_request_if) {
					return;
				}
				var hit = false;
				if (f.on_request_if === 'true') {
					hit = bool(raw(f.id)) === true;
				} else if (f.on_request_if === 'false') {
					hit = bool(raw(f.id)) === false;
				} else if (f.on_request_if === 'filled') {
					hit = str(raw(f.id)) !== '';
				}
				if (!hit) {
					return;
				}
				var effect = f.on_request_effect || (f.on_request_if === 'true' ? 'whole' : 'note');
				if (effect === 'whole') {
					whole.push(f.id);
				} else {
					note(NOTE_EXTRA);
				}
			});
		});

		var subtotal = 0;
		lines.forEach(function (l) {
			if (l.amount_cents !== null) {
				subtotal += l.amount_cents;
			}
		});
		var minRaw = pnum(modeId + '_min_price');
		var minCents = minRaw === null ? 0 : rnd(minRaw * 100);
		var status = whole.length ? 'on_request' : incomplete.length ? 'incomplete' : missing.length ? 'on_request' : 'ok';
		var label = resultLabel({ result_label: setting('result_label'), klavier_result_label: setting('klavier_result_label') }, modeId);
		var vatIncluded = setting('prices_include_vat') !== 'nein';
		var result = {
			mode: modeId,
			status: status,
			reason: whole.length ? 'special' : incomplete.length ? 'incomplete' : missing.length ? 'missing_price' : null,
			special_fields: whole,
			incomplete_fields: incomplete,
			incomplete_text: incomplete.length ? INCOMPLETE_TEXT[modeId] : null,
			missing_keys: missing,
			lines: lines,
			subtotal_cents: subtotal,
			minimum_cents: minCents,
			minimum_applied: false,
			total_cents: null,
			total_eur: null,
			label: label,
			vat_included: vatIncluded,
			vat_text: (vatIncluded ? 'inkl.' : 'zzgl.') + ' ' + (schema.vat_rate_percent || 19) + ' % MwSt.',
			preisniveau_percent: pct,
			volume_m3: volume,
			crew: crew,
			boxes: boxInfo,
			meta: meta,
			notes: notes,
			deposit: null,
			display: status === 'incomplete' ? '–' : 'Preis auf Anfrage'
		};
		if (status === 'ok') {
			result.minimum_applied = minCents > subtotal;
			result.total_cents = Math.max(subtotal, minCents);
			result.total_eur = rnd(result.total_cents / 100);
			result.display = label + ' ' + formatInt(result.total_eur) + ' €';
			var dp = pnum0(modeId + '_deposit_percent');
			if (setting(modeId + '_deposit_enabled') === 'ja' && dp > 0) {
				var eur = rnd((result.total_eur * dp) / 100);
				result.deposit = {
					percent: dp,
					eur: eur,
					text: 'Anzahlung ' + fmtNum(dp) + ' % (' + formatInt(eur) + ' €) bei Auftragserteilung'
				};
			}
		}
		return result;
	}

	return {
		calculate: calculate,
		formatInt: formatInt,
		formatCents: formatCents,
		fmtNum: fmtNum,
		num: num,
		bool: bool,
		rnd: rnd,
		resultLabel: resultLabel,
		NOTE_EXTRA: NOTE_EXTRA
	};
});
