// Interactive SVG Line Chart for Tryout Score Trends vs PTN Wishlist Target Score
(function (UTBK) {
  var html = window.html;
  var useState = React.useState;

  UTBK.TryoutChart = function TryoutChart(props) {
    var tryouts = props.tryouts || [];
    var targetScore = Number(props.targetScore || 700);
    var wishlistLabel = props.wishlistLabel || 'Target PTN';
    var metric = props.metric || 'AVERAGE'; // 'AVERAGE' or subtest code

    var activeIdxState = useState(tryouts.length ? tryouts.length - 1 : -1);
    var activeIdx = activeIdxState[0];
    var setActiveIdx = activeIdxState[1];

    if (!tryouts.length) return null;

    var safeIdx = Math.min(Math.max(0, activeIdx), tryouts.length - 1);
    var sorted = tryouts.slice().sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date));
    });

    function getVal(item) {
      if (metric === 'AVERAGE') return Number(item.average || 0);
      return Number((item.scores && item.scores[metric]) || 0);
    }

    var values = sorted.map(getVal);
    var allNums = values.concat([targetScore]);
    var minVal = Math.max(0, Math.floor((Math.min.apply(null, allNums) - 60) / 50) * 50);
    var maxVal = Math.min(1000, Math.ceil((Math.max.apply(null, allNums) + 50) / 50) * 50);
    if (maxVal - minVal < 150) {
      minVal = Math.max(0, minVal - 50);
      maxVal = Math.min(1000, maxVal + 50);
    }

    var W = 680;
    var H = 270;
    var padL = 46;
    var padR = 24;
    var padT = 26;
    var padB = 38;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xFor(i) {
      if (sorted.length === 1) return padL + plotW / 2;
      return padL + (i / (sorted.length - 1)) * plotW;
    }

    function yFor(v) {
      var ratio = (v - minVal) / Math.max(1, maxVal - minVal);
      return padT + plotH - ratio * plotH;
    }

    var points = sorted.map(function (item, idx) {
      return {
        x: xFor(idx),
        y: yFor(getVal(item)),
        val: getVal(item),
        item: item,
        idx: idx,
      };
    });

    var linePath = points.map(function (p, i) {
      return (i === 0 ? 'M ' : 'L ') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
    }).join(' ');

    var areaPath = points.length > 1
      ? linePath + ' L ' + points[points.length - 1].x.toFixed(1) + ' ' + (padT + plotH) + ' L ' + points[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z'
      : '';

    var targetY = yFor(targetScore);
    var yTicks = [];
    var stepCount = 4;
    for (var t = 0; t <= stepCount; t++) {
      var tickVal = Math.round(minVal + ((maxVal - minVal) / stepCount) * t);
      yTicks.push({ val: tickVal, y: yFor(tickVal) });
    }

    var strokeColor = metric === 'AVERAGE'
      ? '#6366f1'
      : (UTBK.SUBTEST_MAP[metric] ? UTBK.SUBTEST_MAP[metric].color : '#6366f1');

    var selectedPoint = points[safeIdx] || points[points.length - 1];
    var prevPoint = safeIdx > 0 ? points[safeIdx - 1] : null;
    var deltaPrev = prevPoint ? selectedPoint.val - prevPoint.val : null;
    var deltaTarget = selectedPoint.val - targetScore;

    return html`
      <div className="space-y-4">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox=${'0 0 ' + W + ' ' + H}
            className="w-full min-w-[460px] h-auto select-none"
            role="img"
            aria-label="Grafik tren skor Tryout UTBK"
          >
            <defs>
              <linearGradient id="toAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor=${strokeColor} stopOpacity="0.26" />
                <stop offset="100%" stopColor=${strokeColor} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            <!-- Horizontal Y Gridlines & Labels -->
            ${yTicks.map(function (tk) {
              return html`
                <g key=${tk.val}>
                  <line
                    x1=${padL}
                    y1=${tk.y}
                    x2=${W - padR}
                    y2=${tk.y}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="1"
                  />
                  <text
                    x=${padL - 8}
                    y=${tk.y + 4}
                    textAnchor="end"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px] font-medium"
                  >
                    ${tk.val}
                  </text>
                </g>
              `;
            })}

            <!-- Target Score Horizontal Dashed Line (Wishlist PTN) -->
            <g>
              <line
                x1=${padL}
                y1=${targetY}
                x2=${W - padR}
                y2=${targetY}
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
              <rect
                x=${W - padR - 138}
                y=${Math.max(4, targetY - 22)}
                width="138"
                height="18"
                rx="9"
                fill="#10b981"
              />
              <text
                x=${W - padR - 69}
                y=${Math.max(16, targetY - 10)}
                textAnchor="middle"
                fill="#ffffff"
                className="text-[10px] font-bold"
              >
                Target PTN: ${targetScore}
              </text>
            </g>

            <!-- Area Fill -->
            ${areaPath && html`<path d=${areaPath} fill="url(#toAreaGrad)" />`}

            <!-- Main Line -->
            ${points.length > 1 && html`
              <path
                d=${linePath}
                fill="none"
                stroke=${strokeColor}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            `}

            <!-- Data Points + X Labels -->
            ${points.map(function (p) {
              var isSel = p.idx === safeIdx;
              return html`
                <g
                  key=${p.item.id}
                  className="cursor-pointer"
                  onClick=${function () { setActiveIdx(p.idx); }}
                  onMouseEnter=${function () { setActiveIdx(p.idx); }}
                >
                  <!-- Vertical guide on selected -->
                  ${isSel && html`
                    <line
                      x1=${p.x}
                      y1=${padT}
                      x2=${p.x}
                      y2=${padT + plotH}
                      stroke=${strokeColor}
                      strokeOpacity="0.25"
                      strokeDasharray="3 3"
                    />
                  `}
                  <circle cx=${p.x} cy=${p.y} r=${isSel ? 11 : 8} fill=${strokeColor} fillOpacity=${isSel ? 0.18 : 0.01} />
                  <circle
                    cx=${p.x}
                    cy=${p.y}
                    r=${isSel ? 6 : 4.5}
                    fill="#ffffff"
                    stroke=${strokeColor}
                    strokeWidth=${isSel ? 3 : 2.5}
                  />
                  <text
                    x=${p.x}
                    y=${p.y - 11}
                    textAnchor="middle"
                    className=${'text-[11px] font-bold ' + (isSel ? 'fill-slate-900 dark:fill-white' : 'fill-slate-500 dark:fill-slate-400')}
                  >
                    ${p.val}
                  </text>
                  <text
                    x=${p.x}
                    y=${H - 12}
                    textAnchor="middle"
                    className=${'text-[10px] font-medium ' + (isSel ? 'fill-brand-600 dark:fill-brand-400 font-bold' : 'fill-slate-400 dark:fill-slate-500')}
                  >
                    ${UTBK.formatDateID(p.item.date, false)}
                  </text>
                </g>
              `;
            })}
          </svg>
        </div>

        <!-- Interactive Selected Point Inspector Card -->
        ${selectedPoint && html`
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  TO #${selectedPoint.idx + 1} — ${selectedPoint.item.platform}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  (${UTBK.formatDateID(selectedPoint.item.date)})
                </span>
                ${deltaPrev !== null && html`
                  <span className=${'px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ' +
                    (deltaPrev >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300')}>
                    ${deltaPrev >= 0 ? '+' + deltaPrev : deltaPrev} dr TO sebelumnya
                  </span>
                `}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                ${metric === 'AVERAGE' ? 'Rata-rata Total' : UTBK.SUBTEST_MAP[metric].name}:
                <strong className="text-slate-900 dark:text-white ml-1 tabular-nums">${selectedPoint.val}</strong>
                <span className="mx-1.5">•</span>
                Selisih dari ${wishlistLabel} (${targetScore}):
                <strong className=${'ml-1 tabular-nums ' + (deltaTarget >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400')}>
                  ${deltaTarget >= 0 ? '+' + deltaTarget + ' (Tercapai!)' : deltaTarget + ' poin'}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              ${UTBK.SUBTESTS.map(function (s) {
                var sv = selectedPoint.item.scores ? selectedPoint.item.scores[s.code] : '-';
                return html`
                  <div key=${s.code} className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] tabular-nums">
                    <span className="font-bold text-slate-500 dark:text-slate-400">${s.code}:</span>
                    <span className="font-bold text-slate-900 dark:text-white ml-1">${sv}</span>
                  </div>
                `;
              })}
            </div>
          </div>
        `}
      </div>
    `;
  };
})(window.UTBK);
