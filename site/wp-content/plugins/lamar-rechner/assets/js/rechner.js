/*!
 * Lamar Preisrechner – frontend (vanilla JS, no dependencies, no cookies, no tracking).
 * Live estimate via LamarEngine (engine.js); the server recalculates on submit.
 */
(function () {
	'use strict';

	var DATA = window.LamarRechnerData || {};
	var Engine = window.LamarEngine;
	var distanceCache = {};

	function $(root, sel) {
		return root.querySelector(sel);
	}
	function $$(root, sel) {
		return Array.prototype.slice.call(root.querySelectorAll(sel));
	}
	function debounce(fn, ms) {
		var t;
		return function () {
			var args = arguments;
			clearTimeout(t);
			t = setTimeout(function () {
				fn.apply(null, args);
			}, ms);
		};
	}
	function fmtQty(n) {
		if (Math.floor(n) === n) {
			return Engine.formatInt(n);
		}
		return String(Math.round(n * 100) / 100).replace('.', ',');
	}
	function el(tag, cls, text) {
		var e = document.createElement(tag);
		if (cls) {
			e.className = cls;
		}
		if (text !== undefined) {
			e.textContent = text;
		}
		return e;
	}

	/* ------------------------------------------------------------ fields */

	function fieldValue(panel, id) {
		var inputs = $$(panel, '[data-field="' + id + '"]');
		if (!inputs.length) {
			return null;
		}
		if (inputs[0].type === 'radio') {
			var checked = inputs.filter(function (i) {
				return i.checked;
			})[0];
			return checked ? checked.value : null;
		}
		return inputs[0].value;
	}

	function isHidden(node, stop) {
		while (node && node !== stop) {
			if (node.hidden) {
				return true;
			}
			node = node.parentElement;
		}
		return false;
	}

	/** Values of the visible fields of a panel (hidden fields = null, like the server). */
	function collect(panel) {
		var out = {};
		$$(panel, '[data-field-wrap]').forEach(function (wrap) {
			var id = wrap.getAttribute('data-field-wrap');
			var v = fieldValue(wrap, id);
			out[id] = isHidden(wrap, panel) ? null : v;
		});
		// Anfahrt (depot -> pickup PLZ): only for the live estimate; the server computes it itself.
		out.anfahrt_km = typeof panel.lrAnfahrt === 'number' ? panel.lrAnfahrt : null;
		return out;
	}

	function applyVisibility(panel) {
		$$(panel, '[data-visible-if]').forEach(function (wrap) {
			var cond = JSON.parse(wrap.getAttribute('data-visible-if'));
			var v = fieldValue(panel, cond.field);
			wrap.hidden = v === null || v === '' || v === cond.not;
		});
		$$(panel, '[data-required-if]').forEach(function (wrap) {
			var cond = JSON.parse(wrap.getAttribute('data-required-if'));
			var req = Engine.num(String(fieldValue(panel, cond.field) || '')) > (cond.gt || 0);
			wrap.classList.toggle('lr-field--required', req);
			var label = $(wrap, '.lr-label');
			if (label && req && !$(label, '.lr-req')) {
				var star = el('span', 'lr-req', ' *');
				star.setAttribute('aria-hidden', 'true');
				label.appendChild(star);
			} else if (label && !req && $(label, '.lr-req')) {
				label.removeChild($(label, '.lr-req'));
			}
			var control = $(wrap, '.lr-control');
			if (control) {
				control.required = req;
			}
		});
		$$(panel, 'details.lr-section--fold').forEach(function (det) {
			var n = 0;
			$$(det, 'input[type="number"], textarea').forEach(function (i) {
				if (i.type === 'number' && Engine.num(i.value) > 0 && i.step === '1') {
					n += Engine.num(i.value);
				} else if (i.type !== 'number' && i.value.trim() !== '') {
					n += 1;
				} else if (i.type === 'number' && i.step !== '1' && Engine.num(i.value) > 0) {
					n += 1;
				}
			});
			var badge = $(det, '[data-lr-badge]');
			badge.hidden = n === 0;
			badge.textContent = n ? fmtQty(n) : '';
		});
	}

	/* ------------------------------------------------------------ errors */

	function clearErrors(scope) {
		$$(scope, '.lr-field--invalid').forEach(function (w) {
			w.classList.remove('lr-field--invalid');
		});
		$$(scope, '[aria-invalid="true"]').forEach(function (c) {
			c.removeAttribute('aria-invalid');
		});
		$$(scope, '.lr-error').forEach(function (p) {
			p.hidden = true;
			p.textContent = '';
		});
	}

	function setError(wrap, msg) {
		if (!wrap) {
			return null;
		}
		wrap.classList.add('lr-field--invalid');
		var p = $(wrap, '.lr-error');
		if (p) {
			p.textContent = msg;
			p.hidden = false;
		}
		var controls = $$(wrap, 'input:not([type="hidden"]), select, textarea');
		controls.forEach(function (c) {
			c.setAttribute('aria-invalid', 'true');
		});
		var det = wrap.closest('details');
		if (det) {
			det.open = true;
		}
		return controls[0] || null;
	}

	/* ------------------------------------------------------------ distance */

	/** km between two PLZ via /distanz (cached); resolves {km: number|null} or null on network errors. */
	
function setupAnfahrt(){return function(){};}
function setupDistance(panel,onChange){
  var input=panel.querySelector('[data-computed="route"]');
  if(!input)return function(){};
  var wrap=input.closest('[data-field-wrap]');
  function manual(){
    wrap.querySelector('[data-lr-distance-manual]').hidden=false;
    wrap.querySelector('[data-lr-distance-status]').textContent='Vorschau · Bitte die Strecke in Kilometern eintragen.';
  }
  manual();
  return manual;
}
function initRechner(root) {
		if (!Engine || !DATA.schema) {
			return;
		}
		var form = $(root, '.lr-form');
		var tabs = $$(root, '[role="tab"]');
		var panels = {};
		$$(root, '[data-mode-panel]').forEach(function (p) {
			panels[p.getAttribute('data-mode-panel')] = p;
		});
		var mode = root.getAttribute('data-default-mode');
		var hash = (location.hash || '').slice(1);
		if (panels[hash]) {
			mode = hash;
		}
		var out = {
			total: $(root, '[data-lr-total]'),
			vat: $(root, '[data-lr-vat]'),
			hint: $(root, '[data-lr-hint]'),
			meta: $(root, '[data-lr-meta]'),
			deposit: $(root, '[data-lr-deposit]'),
			lines: $(root, '[data-lr-lines]'),
			sticky: $(root, '[data-lr-sticky]'),
			stickyAmount: $(root, '[data-lr-sticky-amount]'),
			estimate: $(root, '.lr-estimate')
		};
		var last = null;
		// Setting "Preis für Kunden anzeigen": false = the price only goes out in the e-mail after sending.
		var showPrice = DATA.showPrice !== false;
		var distanceUpdaters = {};
		var anfahrtUpdaters = {};

		function render() {
			var panel = panels[mode];
			applyVisibility(panel);
			var r = Engine.calculate(DATA.schema, mode, collect(panel), DATA.prices, DATA.settings);
			last = r; if(window.updatePreview)updatePreview(panel,r,Engine);
			updateBoxEstimate(panel, r);
			if (!showPrice) {
				return;
			}
			var hint = [];
			if (r.status === 'ok') {
				if (r.minimum_applied) {
					hint.push('Mindestpreis berücksichtigt.');
				}
			} else if (r.reason === 'special') {
				hint.push('Mit Kran oder Außenaufzug erstellen wir Ihnen gern ein individuelles Angebot.');
			} else if (r.reason === 'incomplete') {
				hint.push(r.incomplete_text || 'Bitte vervollständigen Sie Ihre Angaben.');
			} else {
				hint.push('Für einzelne Positionen erstellen wir Ihnen gern ein individuelles Angebot.');
			}
			hint = hint.concat(r.notes);
			if (out.total.textContent !== r.display) {
				out.total.textContent = r.display;
			}
			out.vat.textContent = r.status === 'ok' ? r.vat_text : '';
			out.hint.textContent = hint.join(' ');
			out.hint.hidden = !hint.length;
			out.stickyAmount.textContent = r.display;
			out.deposit.textContent = r.deposit ? r.deposit.text : '';
			out.deposit.hidden = !r.deposit;
			var meta = r.status === 'incomplete' ? [] : r.meta || [];
			out.meta.innerHTML = '';
			meta.forEach(function (m) {
				out.meta.appendChild(el('li', '', m));
			});
			out.meta.hidden = !meta.length;

			out.lines.innerHTML = '';
			r.lines.forEach(function (l) {
				var tr = el('tr');
				var td = el('td');
				td.appendChild(el('span', 'lr-line-label', l.label));
				td.appendChild(el('span', 'lr-line-detail', l.detail));
				tr.appendChild(td);
				tr.appendChild(el('td', 'lr-num', l.amount_cents === null ? 'auf Anfrage' : Engine.formatCents(l.amount_cents) + ' €'));
				out.lines.appendChild(tr);
			});
			if (r.minimum_applied) {
				var tr = el('tr', 'lr-line-min');
				var tdm = el('td');
				tdm.appendChild(el('span', 'lr-line-label', 'Mindestpreis'));
				tdm.appendChild(el('span', 'lr-line-detail', 'die Schätzung liegt darunter'));
				tr.appendChild(tdm);
				tr.appendChild(el('td', 'lr-num', Engine.formatCents(r.minimum_cents) + ' €'));
				out.lines.appendChild(tr);
			}
		}
		var renderSoon = debounce(render, 120);

		// Empty box field = we estimate from the furniture. Show that number, so "+" starts from it
		// instead of from 0 (which would make the estimate drop on the first click).
		function updateBoxEstimate(panel, r) {
			var input = $(panel, '[data-field="boxes_count"]');
			if (!input) {
				return;
			}
			var est = r.boxes && r.boxes.estimate > 0 ? r.boxes.estimate : 0;
			input.setAttribute('data-estimate', String(est));
			input.placeholder = est ? 'ca. ' + est : '0';
		}

		function activate(m, focus) {
			mode = m;
			tabs.forEach(function (t) {
				var on = t.getAttribute('data-mode') === m;
				t.setAttribute('aria-selected', on ? 'true' : 'false');
				t.tabIndex = on ? 0 : -1;
				if (on && focus) {
					t.focus();
				}
			});
			Object.keys(panels).forEach(function (k) {
				panels[k].hidden = k !== m;
			});
			clearErrors(root);
			if (history.replaceState) {
				history.replaceState(null, '', '#' + m);
			}
			distanceUpdaters[m]();
			anfahrtUpdaters[m]();
			render();
		}

		tabs.forEach(function (t, i) {
			t.addEventListener('click', function () {
				activate(t.getAttribute('data-mode'), false);
			});
			t.addEventListener('keydown', function (ev) {
				var j = null;
				if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
					j = (i + 1) % tabs.length;
				} else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
					j = (i - 1 + tabs.length) % tabs.length;
				} else if (ev.key === 'Home') {
					j = 0;
				} else if (ev.key === 'End') {
					j = tabs.length - 1;
				}
				if (j !== null) {
					ev.preventDefault();
					activate(tabs[j].getAttribute('data-mode'), true);
				}
			});
		});

		Object.keys(panels).forEach(function (k) {
			distanceUpdaters[k] = setupDistance(panels[k], renderSoon);
			anfahrtUpdaters[k] = setupAnfahrt(panels[k], renderSoon);
		});

		form.addEventListener('input', renderSoon);
		form.addEventListener('change', renderSoon);
		form.addEventListener('click', function (ev) {
			var b = ev.target.closest('.lr-step');
			if (!b) {
				return;
			}
			var input = $(b.parentElement, 'input');
			var base = input.value === '' && input.getAttribute('data-estimate') ? Number(input.getAttribute('data-estimate')) : Engine.num(input.value);
			var v = Math.max(0, Math.round(base + Number(b.getAttribute('data-step'))));
			input.value = v ? String(v) : '';
			input.dispatchEvent(new Event('input', { bubbles: true }));
		});

		// Sticky mini total while the estimate box is off-screen.
		if (showPrice && out.sticky && out.estimate && 'IntersectionObserver' in window) {
			var formVisible = false;
			var estVisible = false;
			var sync = function () {
				out.sticky.hidden = !(formVisible && !estVisible);
			};
			new IntersectionObserver(function (e) {
				formVisible = e[0].isIntersecting;
				sync();
			}).observe(form);
			new IntersectionObserver(function (e) {
				estVisible = e[0].isIntersecting;
				sync();
			}).observe(out.estimate);
			out.sticky.addEventListener('click', function () {
				out.estimate.scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
		}

		
activate(mode,false);
window.addEventListener("hashchange",function(){var key=location.hash.slice(1);if(Object.prototype.hasOwnProperty.call(panels,key)){activate(key,false);root.scrollIntoView();}});
}
document.querySelectorAll('[data-lr="rechner"]').forEach(initRechner);
})();
