/* =========================================================
   عمر جروب — تطبيق العميل (نسخة أولى)
   بيانات محلية على الجهاز + إرسال الطلب على واتساب.
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.OG_CONFIG || {};
  var DEFAULT_SETTINGS = {
    brand: 'عمر جروب',
    tagline: 'شحن · فواتير · تحويل · تكنولوجيا',
    whatsapp: CFG.whatsapp || '201000000000',
    staffUser: 'staff',
    staffPass: '1234',
    managerUser: 'manager',
    managerPass: '1234',
    commissionPercent: 0,
    commissionFixed: 0,
    rechargePresets: [5, 10, 15, 20, 25, 50, 100],
    storeNote: 'السعر بيتحدد من المحل، وبيتبعتلك على واتساب قبل التنفيذ.'
  };

  var K = { settings: 'og_settings_v1', orders: 'og_orders_v1', session: 'og_session_v1', draft: 'og_draft_v1' };

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function settings() {
    var s = read(K.settings, {});
    var out = Object.assign({}, DEFAULT_SETTINGS, s || {});
    if (!out.whatsapp) out.whatsapp = DEFAULT_SETTINGS.whatsapp;
    return out;
  }
  function saveSettings(patch) {
    var s = Object.assign(settings(), patch || {});
    write(K.settings, s);
    return s;
  }
  function orders() { return read(K.orders, []) || []; }
  function saveOrders(list) { write(K.orders, list); }
  function session() { return read(K.session, null); }
  function saveSession(v) { write(K.session, v); }

  /* ---------------- icons ---------------- */
  var ICONS = {
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3"/>',
    wifi: '<path d="M4.5 11.5a11 11 0 0 1 15 0"/><path d="M7.8 15a6.4 6.4 0 0 1 8.4 0"/><circle cx="12" cy="18.3" r="1.1"/>',
    bolt: '<path d="M13 2.5 5 13.5h5.5L10.5 21.5 19 10.5h-5.6L13 2.5z"/>',
    cap: '<path d="M2.5 8.2 12 4l9.5 4.2L12 12.4 2.5 8.2z"/><path d="M6.5 10.4v4.6c0 1.9 2.6 3.1 5.5 3.1s5.5-1.2 5.5-3.1v-4.6"/>',
    receipt: '<path d="M6 2.8h12v18.4l-3-2-3 2-3-2-3 2V2.8z"/><path d="M9 8h6M9 11.6h6M9 15.2h3.5"/>',
    shield: '<path d="M12 3.2 19 6v6c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6l7-2.8z"/><path d="M9.2 11.8l2 2 3.6-3.8"/>',
    heart: '<path d="M12 20.3S4.8 16 4.8 10.9A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.2 2.9c0 5.1-7.2 9.4-7.2 9.4z"/>',
    gamepad: '<rect x="2.2" y="7" width="19.6" height="10" rx="4.4"/><path d="M7 10.2v3.6M5.2 12h3.6"/><circle cx="16.2" cy="11" r="1"/><circle cx="18.4" cy="13.4" r="1"/>',
    plane: '<path d="M10.4 20.8l2.2-6.1 8.4-4.4-1-2-9.2 3.2-4.2-5.2H4.3l2.1 6.2-3.9 2.1.9 2 4.9-1.1 1.2 5.3h.9z"/>',
    transfer: '<path d="M4 8.2h13.5l-3.2-3.2"/><path d="M20 15.8H6.5l3.2 3.2"/>',
    doc: '<path d="M6.5 2.8h7.2l4.3 4.3v14.1H6.5V2.8z"/><path d="M13.5 2.9v4.3h4.2"/><path d="M9.4 12.5h6M9.4 16h6"/>',
    bag: '<path d="M4.8 8h14.4l-1.1 12.2H5.9L4.8 8z"/><path d="M9 8V6.2a3 3 0 0 1 6 0V8"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 21 21"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    orders: '<path d="M7 3.2h10v17.6H7z"/><path d="M10 8h4M10 11.6h4M10 15.2h2.5"/>',
    check: '<path d="M20 6.5 9.5 17 4 11.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>',
    wa: '<path d="M20.4 11.6a8.4 8.4 0 0 1-12.3 7.4L3.6 20.4l1.4-4.4a8.4 8.4 0 1 1 15.4-4.4z"/><path d="M8.9 8.6c.4-.1.9.6 1.1 1 .2.5-.4.9-.5 1.2-.1.3 1 1.8 1.8 2.3.5.3.9.5 1.2.2.3-.3.6-.8.9-.8.3 0 1.4.7 1.5 1 .1.3-.2 1.2-.6 1.4-.5.3-1.5.3-2.6-.3-1.6-.8-2.9-2.3-3.4-3.5-.3-.9-.1-1.6.2-1.9.2-.3.4-.6.4-.6z"/>',
    install: '<path d="M12 3.5v11"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
    user: '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20.4c0-3.6 3.2-5.8 7.2-5.8s7.2 2.2 7.2 5.8"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.2M12 18.4v2.2M4.6 7.9l1.9 1.1M17.5 15l1.9 1.1M4.6 16.1l1.9-1.1M17.5 9l1.9-1.1"/>',
    trash: '<path d="M4.8 7h14.4"/><path d="M9.4 7V5.2h5.2V7"/><path d="M6.6 7l.9 12.8h9l.9-12.8"/>'
  };
  function ic(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- services data ---------------- */
  function F(key, label, type, extra) {
    return Object.assign({ key: key, label: label, type: type }, extra || {});
  }

  var CATS = [
    {
      id: 'recharge', title: 'شحن رصيد', icon: 'phone',
      desc: 'أورنج · فودافون · اتصالات · وي',
      services: [
        { id: 'orange', name: 'أورنج', kind: 'recharge' },
        { id: 'vodafone', name: 'فودافون', kind: 'recharge' },
        { id: 'etisalat', name: 'اتصالات', kind: 'recharge' },
        { id: 'we', name: 'وي', kind: 'recharge' }
      ]
    },
    {
      id: 'transfer', title: 'تحويل أموال', icon: 'transfer',
      desc: 'محافظ إلكترونية وإنستاباي',
      services: [
        { id: 'vodafone-cash', name: 'فودافون كاش', icon: 'transfer', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'orange-cash', name: 'أورنج كاش', icon: 'transfer', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'etisalat-money', name: 'اتصالات موني', icon: 'transfer', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'we-pay', name: 'وي كاش / وي باي', icon: 'transfer', fields: [
          F('target', 'رقم المحفظة اللي هتحوّل عليه', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'instapay', name: 'إنستاباي', icon: 'transfer', fields: [
          F('target', 'رقم الموبايل أو عنوان إنستاباي', 'text', { placeholder: 'name@instapay أو 01xxxxxxxxx' }),
          F('amount', 'المبلغ', 'amount')
        ]},
        { id: 'cairo-cash', name: 'القاهرة كاش', icon: 'transfer', soon: true }
      ]
    },
    {
      id: 'bills', title: 'فواتير وتجديد', icon: 'receipt',
      desc: 'باقات، أرضي، جامعة، قروض',
      services: [
        { id: 'mobile-bundle', name: 'تجديد باقة', icon: 'phone', fields: [
          F('bundle', 'اسم الباقة أو فئتها', 'text', { placeholder: 'مثال: باقة ٢٠٠٠ دقيقة' }),
          F('target', 'رقم الموبايل', 'tel', { placeholder: '01xxxxxxxxx' }),
          F('amount', 'قيمة الباقة', 'amount', { optional: true })
        ]},
        { id: 'landline-renew', name: 'تليفون أرضي', icon: 'receipt', fields: [
          F('target', 'رقم التليفون الأرضي', 'landline', { placeholder: '02xxxxxxxx' }),
          F('amount', 'قيمة الاشتراك', 'amount', { optional: true })
        ]},
        { id: 'landline-bill', name: 'دفع فاتورة أرضي', icon: 'receipt', fields: [
          F('target', 'رقم التليفون الأرضي', 'landline', { placeholder: '02xxxxxxxx' }),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]},
        { id: 'university', name: 'مصاريف جامعة', icon: 'cap', fields: [
          F('entity', 'الجامعة والكلية', 'text', { placeholder: 'مثال: جامعة الزقازيق — تجارة' }),
          F('account', 'كود الطالب أو رقم الجلوس', 'text', {}),
          F('amount', 'المبلغ المطلوب', 'amount', { optional: true })
        ]},
        { id: 'fawrypay', name: 'فوري باي', icon: 'transfer', fields: [
          F('amount', 'المبلغ', 'amount'),
          F('note', 'ملاحظات', 'textarea', { optional: true })
        ]},
        { id: 'loans', name: 'قروض وأقساط', icon: 'receipt', fields: [
          F('entity', 'الجهة أو الشركة', 'text', { placeholder: 'مثال: فاليو / أمان / تمويلي' }),
          F('account', 'رقم العقد أو العميل', 'text', {}),
          F('amount', 'قيمة القسط', 'amount', { optional: true })
        ]},
        { id: 'elec', name: 'كهرباء', icon: 'bolt', fields: [
          F('account', 'رقم العداد أو الاشتراك', 'text', { placeholder: 'رقم المشترك' }),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]},
        { id: 'water', name: 'مياه', icon: 'bolt', fields: [
          F('account', 'رقم الاشتراك', 'text', {}),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]},
        { id: 'gas', name: 'غاز طبيعي', icon: 'bolt', fields: [
          F('account', 'رقم الاشتراك', 'text', {}),
          F('amount', 'قيمة الفاتورة', 'amount', { optional: true })
        ]}
      ]
    },
    {
      id: 'products', title: 'منتجات', icon: 'bag',
      desc: 'سماعات، شواحن، بطاريات، اسكرينات',
      services: [
        { id: 'earbuds', name: 'سماعات', icon: 'bag', kind: 'product' },
        { id: 'charger', name: 'شواحن', icon: 'bag', kind: 'product' },
        { id: 'battery', name: 'بطاريات', icon: 'bag', kind: 'product' },
        { id: 'screen', name: 'اسكرينات', icon: 'bag', kind: 'product' },
        { id: 'keyboard', name: 'كيبورد', icon: 'bag', kind: 'product' },
        { id: 'mouse', name: 'ماوس', icon: 'bag', kind: 'product' }
      ]
    },
    {
      id: 'more', title: 'خدمات أخرى', icon: 'doc',
      desc: 'كروت، تبرعات، طيران، تأمين',
      services: [
        { id: 'psn', name: 'بلايستيشن', icon: 'gamepad', fields: [
          F('item', 'نوع الكارت أو الفئة', 'text', { placeholder: 'مثال: 10$ / Plus' }),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'xbox', name: 'إكس بوكس', icon: 'gamepad', fields: [
          F('item', 'نوع الكارت أو الفئة', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'steam', name: 'ستيم', icon: 'gamepad', fields: [
          F('item', 'نوع الكارت أو الفئة', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'googleplay', name: 'جوجل بلاي / آيتيونز', icon: 'gamepad', fields: [
          F('item', 'المتجر والفئة', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'games', name: 'ألعاب أونلاين', icon: 'gamepad', fields: [
          F('item', 'اسم اللعبة والباقة', 'text', { placeholder: 'مثال: ببجي ٦٠٠ شدة' }),
          F('account', 'الآيدي أو رقم الحساب', 'text', {}),
          F('amount', 'القيمة', 'amount', { optional: true })
        ]},
        { id: 'donate', name: 'تبرع', icon: 'heart', fields: [
          F('entity', 'الجهة', 'select', { options: ['مصر الخير', 'بنك الطعام المصري', 'جمعية الأورمان', 'تحيا مصر', 'رسالة', 'جهة أخرى'] }),
          F('amount', 'قيمة التبرع', 'amount')
        ]},
        { id: 'flight', name: 'تذاكر طيران', icon: 'plane', fields: [
          F('entity', 'شركة الطيران', 'text', { optional: true }),
          F('route', 'المسار', 'text', { placeholder: 'من — إلى' }),
          F('date', 'تاريخ السفر', 'date', { optional: true }),
          F('qty', 'عدد التذاكر', 'number', { placeholder: '1' }),
          F('amount', 'الميزانية أو المبلغ', 'amount', { optional: true })
        ]},
        { id: 'train', name: 'تذاكر قطارات', icon: 'plane', fields: [
          F('route', 'المسار', 'text', { placeholder: 'من — إلى' }),
          F('date', 'تاريخ السفر', 'date', { optional: true }),
          F('qty', 'عدد التذاكر', 'number', { placeholder: '1' }),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'insurance', name: 'قسط تأمين', icon: 'shield', fields: [
          F('entity', 'شركة التأمين', 'text', {}),
          F('account', 'رقم الوثيقة', 'text', {}),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]},
        { id: 'traffic', name: 'مخالفات مرورية', icon: 'doc', fields: [
          F('plate', 'رقم اللوحة', 'text', {}),
          F('account', 'رقم المخالفة', 'text', { optional: true }),
          F('amount', 'المبلغ', 'amount', { optional: true })
        ]}
      ]
    }
  ];

  var PRODUCT_FIELDS = [
    F('item', 'الموديل أو الوصف', 'text', { placeholder: 'اكتب اسم الجهاز أو الموديل اللي عايزه' }),
    F('qty', 'الكمية', 'number', { placeholder: '1' }),
    F('note', 'ملاحظات', 'textarea', { optional: true, placeholder: 'لون، ضمان، أي تفاصيل تانية' })
  ];

  function catById(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }
  function svcById(cat, id) {
    if (!cat) return null;
    for (var i = 0; i < cat.services.length; i++) if (cat.services[i].id === id) return cat.services[i];
    return null;
  }
  function fieldsFor(svc) {
    if (!svc) return [];
    if (svc.kind === 'product') return PRODUCT_FIELDS;
    if (svc.kind === 'recharge') {
      return [
        F('chargeType', 'نوع الشحن', 'seg', { options: ['شحن على الهوا', 'شحن فكة'] }),
        F('amount', 'القيمة', 'amount', { presets: settings().rechargePresets }),
        F('target', 'الرقم اللي هيتم الشحن عليه', 'tel', { placeholder: '01xxxxxxxxx' })
      ];
    }
    return svc.fields || [];
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function digits(s) { return String(s || '').replace(/[^0-9]/g, ''); }
  function egp(n) {
    var v = Number(n || 0);
    return v.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    var h = d.getHours(), ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12;
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' - ' + pad(h12) + ':' + pad(d.getMinutes()) + ' ' + ap;
  }
  function fmtDateHTML(ts) { return '<span dir="ltr">' + esc(fmtDate(ts)) + '</span>'; }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }
  function isMobile(v) { return /^01[0125][0-9]{8}$/.test(digits(v)); }
  function isLandline(v) { return /^0[2-9][0-9]{6,8}$/.test(digits(v)); }
  function nowISO() { return new Date().toISOString(); }

  function commissionFor(amount) {
    var s = settings();
    var pct = Number(s.commissionPercent || 0);
    var fixed = Number(s.commissionFixed || 0);
    if (!amount || amount <= 0) return fixed > 0 ? fixed : 0;
    var c = 0;
    if (pct > 0) c += amount * pct / 100;
    if (fixed > 0) c += fixed;
    return Math.round(c * 100) / 100;
  }

  function orderText(o) {
    var s = settings();
    var lines = [];
    lines.push('طلب جديد من تطبيق ' + s.brand);
    lines.push('رقم الطلب: ' + o.id);
    lines.push('العميل: ' + o.customer.name + ' — ' + o.customer.phone);
    lines.push('الخدمة: ' + o.catTitle + ' — ' + o.serviceName);
    (o.fields || []).forEach(function (f) { lines.push(f.label + ': ' + f.value); });
    if (o.amount != null) {
      lines.push('المبلغ: ' + egp(o.amount));
      if (o.commission > 0) {
        lines.push('العمولة: ' + egp(o.commission));
        lines.push('الإجمالي: ' + egp(o.total));
      }
    }
    if (o.note) lines.push('ملاحظات: ' + o.note);
    lines.push('التاريخ: ' + fmtDate(o.ts));
    return lines.join('\n');
  }
  function waLink(text) {
    var n = digits(settings().whatsapp);
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
  }

  /* ---------------- chrome ---------------- */
  function topbar(opts) {
    opts = opts || {};
    var s = settings();
    var actions = '';
    if (opts.back) {
      actions += '<button class="og-back" data-act="back">' + ic('back') + 'رجوع</button>';
    }
    var right = '';
    if (opts.right) right = opts.right;
    return '<header class="og-top"><div class="og-wrap">' +
      (opts.back ? actions : '') +
      '<a class="og-brand" href="#/">' +
        '<img src="./icons/icon-192.png" alt="">' +
        '<div><b>' + esc(s.brand) + '</b><span>' + esc(s.tagline) + '</span></div>' +
      '</a>' +
      '<div class="og-top-actions">' + right + '</div>' +
      '</div></header>';
  }
  function ordersBtn() {
    return '<a class="og-iconbtn" href="#/orders" aria-label="طلباتي">' + ic('orders') + '</a>';
  }
  function footer() {
    return '<footer class="og-foot"><div>نسخة تجريبية · ' + esc(settings().brand) +
      '</div><div class="og-foot-links"><a href="#/staff">' + ic('user') + ' دخول الموظف</a>' +
      '<a href="#/manager">' + ic('lock') + ' دخول المدير</a></div></footer>';
  }

  /* ---------------- home ---------------- */
  function renderHome(query) {
    var s = settings();
    var ses = session();
    var q = (query || '').trim();
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap">';

    html += '<section class="og-hero">' +
      '<span class="og-eyebrow">' + (ses ? 'أهلاً بيك تاني' : 'خدمات الدفع والشحن') + '</span>' +
      '<h1>' + (ses ? 'أهلاً ' + esc(ses.name) : 'كل خدماتك في مكان واحد') + '</h1>' +
      '<p>اختار الخدمة، اكتب البيانات، وأبعت الطلب على واتساب المحل. مفيش دفع جوه التطبيق — الحساب مع المحل.</p>' +
      '<div class="og-hero-meta">' +
        '<span class="og-chip-meta">شحن كل الشبكات</span>' +
        '<span class="og-chip-meta">فواتير ومرافق</span>' +
        '<span class="og-chip-meta">تحويل أموال</span>' +
        '<span class="og-chip-meta">منتجات</span>' +
      '</div></section>';

    html += '<div class="og-search">' + ic('search') +
      '<input id="q" type="search" placeholder="دوّر على خدمة… مثال: شحن، كهرباء، إيربودز" value="' + esc(q) + '" autocomplete="off">' +
      '</div>';

    if (q) {
      var hits = [];
      CATS.forEach(function (c) {
        c.services.forEach(function (sv) {
          var hay = (c.title + ' ' + sv.name + ' ' + (c.desc || '')).toLowerCase();
          if (hay.indexOf(q.toLowerCase()) !== -1) hits.push({ cat: c, svc: sv });
        });
      });
      html += '<div class="og-section-title"><h2>نتائج البحث</h2><span class="og-small og-muted">' + hits.length + ' خدمة</span></div>';
      if (!hits.length) {
        html += '<div class="og-empty">' + ic('search') + 'مفيش خدمة بالاسم ده. جرّب كلمة تانية أو اختار من الأقسام تحت.</div>';
      } else {
        html += '<div class="og-list">' + hits.map(function (h) {
          return '<a class="og-item" href="#/svc/' + h.cat.id + '/' + h.svc.id + '">' +
            '<span class="og-item-ic">' + ic(h.svc.icon || h.cat.icon) + '</span>' +
            '<span class="og-item-txt"><b>' + esc(h.svc.name) + '</b><span>' + esc(h.cat.title) + '</span></span>' +
            ic('chevron', 'og-chev') + '</a>';
        }).join('') + '</div>';
      }
    } else {
      html += '<div class="og-section-title"><h2>الخدمات</h2><span class="og-small og-muted">' + CATS.length + ' قسم</span></div>';
      html += '<div class="og-grid">' + CATS.map(function (c) {
        return '<a class="og-tile" href="#/cat/' + c.id + '">' +
          '<span class="og-tile-ic">' + ic(c.icon) + '</span>' +
          '<span><b>' + esc(c.title) + '</b><span>' + esc(c.desc) + '</span></span></a>';
      }).join('') + '</div>';
    }

    if (!isStandalone()) {
      html += '<div class="og-install">' + ic('install') +
        '<div><b>ثبّت التطبيق على موبايلك</b>من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية» — هيشتغل زي أي أبليكيشن.</div></div>';
    }
    html += footer() + '</div></main>';
    return html;
  }

  function isStandalone() {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  /* ---------------- category ---------------- */
  function renderCat(catId) {
    var c = catById(catId);
    if (!c) return renderMissing();
    var html = topbar({ back: true, right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(c.icon) + '</span>' +
      '<div><h1 class="og-h1">' + esc(c.title) + '</h1><p class="og-sub">' + esc(c.desc) + '</p></div></div>';
    html += '<div class="og-list">' + c.services.map(function (sv) {
      if (sv.soon) {
        return '<div class="og-item" style="opacity:.55;cursor:default">' +
          '<span class="og-item-ic">' + ic(sv.icon || c.icon) + '</span>' +
          '<span class="og-item-txt"><b>' + esc(sv.name) + '</b></span>' +
          '<span class="og-pill og-pill--new">قريبًا</span></div>';
      }
      return '<a class="og-item" href="#/svc/' + c.id + '/' + sv.id + '">' +
        '<span class="og-item-ic">' + ic(sv.icon || c.icon) + '</span>' +
        '<span class="og-item-txt"><b>' + esc(sv.name) + '</b></span>' +
        ic('chevron', 'og-chev') + '</a>';
    }).join('') + '</div>';
    if (c.id === 'store') {
      html += '<div class="og-banner" style="margin-top:14px">' + ic('info') +
        '<div>' + esc(settings().storeNote) + '</div></div>';
    }
    html += '</div></main>';
    return html;
  }

  /* ---------------- service form ---------------- */
  function renderService(catId, svcId) {
    var c = catById(catId), sv = svcById(c, svcId);
    if (!c || !sv) return renderMissing();
    var flds = fieldsFor(sv);
    var d = draftGet(catId, svcId);
    var html = topbar({ back: true, right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(sv.icon || c.icon) + '</span>' +
      '<div><h1 class="og-h1">' + esc(sv.name) + '</h1><p class="og-sub">' + esc(c.title) + '</p></div></div>';
    html += '<form class="og-form" id="svc-form" novalidate>' + flds.map(function (f) {
      return fieldHTML(f, d.values[f.key]);
    }).join('');
    html += '</form>';
    html += '<div class="og-note">' + ic('info') + '<span>الأسعار والعمولات بتتحدد من المحل، ومفيش أي دفع داخل التطبيق.</span></div>';
    html += '<div class="og-cta-bar"><button class="og-btn og-btn--primary" data-act="to-review" data-cat="' + c.id + '" data-svc="' + sv.id + '">' +
      'مراجعة الطلب' + ic('chevron', 'og-flip') + '</button></div>';
    html += '</div></main>';
    return html;
  }

  function fieldHTML(f, value) {
    var v = value == null ? '' : value;
    var id = 'f_' + f.key;
    var req = f.optional ? '' : ' <span style="color:#C0392B">*</span>';
    var out = '<div class="og-field" data-field="' + f.key + '"><label for="' + id + '">' + esc(f.label) + req + '</label>';
    if (f.type === 'seg') {
      out += '<div class="og-seg" data-seg="' + f.key + '">' + f.options.map(function (o) {
        return '<button type="button" data-val="' + esc(o) + '" class="' + (v === o ? 'is-on' : '') + '">' + esc(o) + '</button>';
      }).join('') + '</div><input type="hidden" id="' + id + '" value="' + esc(v) + '">';
    } else if (f.type === 'amount') {
      var presets = f.presets || settings().rechargePresets || [];
      out += '<div class="og-amount-wrap"><input class="og-input" id="' + id + '" type="number" inputmode="decimal" min="0" step="0.5" ' +
        'placeholder="' + esc(f.placeholder || 'اكتب المبلغ') + '" value="' + esc(v) + '"><span class="og-input" style="flex:none;width:auto;background:#F1EEE6;border-color:#E4DED0">ج.م</span></div>';
      out += '<div class="og-chips" data-chips="' + f.key + '">' + presets.map(function (p) {
        return '<button type="button" class="og-chip' + (String(v) === String(p) ? ' is-on' : '') + '" data-val="' + p + '">' + p + '</button>';
      }).join('') + '</div>';
      if (f.optional) {
        out += '<label class="og-check"><input type="checkbox" data-unknown="' + f.key + '"' + (v === '?' ? ' checked' : '') + '> المبلغ مش معايا — المحل يحسبها</label>';
      }
    } else if (f.type === 'select') {
      out += '<select class="og-select" id="' + id + '"><option value="">اختار…</option>' + f.options.map(function (o) {
        return '<option value="' + esc(o) + '"' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      out += '<textarea class="og-textarea" id="' + id + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(v) + '</textarea>';
    } else if (f.type === 'date') {
      out += '<input class="og-input" id="' + id + '" type="date" value="' + esc(v) + '">';
    } else if (f.type === 'number') {
      out += '<input class="og-input" id="' + id + '" type="number" inputmode="numeric" min="1" placeholder="' + esc(f.placeholder || '') + '" value="' + esc(v) + '">';
    } else {
      var it = f.type === 'tel' || f.type === 'landline' ? 'tel' : 'text';
      out += '<input class="og-input" id="' + id + '" type="' + it + '" inputmode="' + (it === 'tel' ? 'numeric' : 'text') + '" ' +
        'placeholder="' + esc(f.placeholder || '') + '" value="' + esc(v) + '">';
    }
    out += '<div class="og-err" data-err="' + f.key + '" hidden></div></div>';
    return out;
  }

  function draftGet(catId, svcId) {
    var d = read(K.draft, null);
    if (!d || d.catId !== catId || d.svcId !== svcId) d = { catId: catId, svcId: svcId, values: {} };
    return d;
  }
  function draftSave(d) { write(K.draft, d); }
  function renderMissing() {
    return topbar({ back: true }) + '<main class="og-main"><div class="og-wrap og-wrap--narrow">' +
      '<div class="og-empty">الصفحة مش موجودة. <a href="#/">ارجع للرئيسية</a></div></div></main>';
  }

  /* ---------------- collect + validate ---------------- */
  function collectForm(catId, svcId) {
    var c = catById(catId), sv = svcById(c, svcId);
    var flds = fieldsFor(sv);
    var values = {}, errors = {};
    flds.forEach(function (f) {
      var el = document.getElementById('f_' + f.key);
      var val = el ? String(el.value || '').trim() : '';
      if (f.type === 'amount') {
        var unknown = document.querySelector('[data-unknown="' + f.key + '"]');
        if (unknown && unknown.checked) { values[f.key] = '?'; return; }
        var num = Number(val);
        if (!val) {
          if (!f.optional) errors[f.key] = 'اكتب المبلغ';
        } else if (isNaN(num) || num <= 0) {
          errors[f.key] = 'المبلغ لازم يكون رقم أكبر من صفر';
        } else {
          values[f.key] = num;
        }
        return;
      }
      if (!val) {
        if (!f.optional) errors[f.key] = 'الحقل ده مطلوب';
        return;
      }
      if (f.type === 'tel' && !isMobile(val)) { errors[f.key] = 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015'; return; }
      if (f.type === 'landline' && !isLandline(val)) { errors[f.key] = 'رقم الأرضي مش مظبوط (مثال: 0223456789)'; return; }
      if (f.type === 'number' && Number(val) < 1) { errors[f.key] = 'لازم رقم أكبر من صفر'; return; }
      values[f.key] = val;
    });
    return { values: values, errors: errors, fields: flds, cat: c, svc: sv };
  }

  function buildPreview(catId, svcId, values) {
    var c = catById(catId), sv = svcById(c, svcId);
    var flds = fieldsFor(sv);
    var rows = [], note = '';
    var amount = null;
    flds.forEach(function (f) {
      var v = values[f.key];
      if (v == null || v === '') return;
      if (f.key === 'amount') {
        if (v === '?') { rows.push({ label: f.label, value: 'مش معايا — المحل يحسبها' }); }
        else { amount = Number(v); }
        return;
      }
      if (f.key === 'note') { note = String(v); return; }
      rows.push({ label: f.label, value: String(v) });
    });
    if (amount != null) rows.push({ label: 'المبلغ', value: egp(amount), strong: true });
    var commission = commissionFor(amount);
    var total = amount == null ? null : Math.round((amount + commission) * 100) / 100;
    return {
      catId: c.id, catTitle: c.title, serviceId: sv.id, serviceName: sv.name,
      rows: rows, note: note, amount: amount, commission: commission, total: total,
      icon: sv.icon || c.icon
    };
  }

  /* ---------------- review ---------------- */
  function renderReview() {
    var d = read(K.draft, null);
    if (!d || !d.catId) {
      return topbar({ back: true }) + '<main class="og-main"><div class="og-wrap og-wrap--narrow">' +
        '<div class="og-empty">مفيش طلب في النص. <a href="#/">اختار خدمة</a></div></div></main>';
    }
    var p = buildPreview(d.catId, d.svcId, d.values);
    var s = settings();
    var ses = session() || { name: '', phone: '' };
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">مراجعة الطلب</h1><p class="og-sub">اتأكد من البيانات قبل الإرسال.</p>';
    html += '<div class="og-card og-pad" style="margin-top:16px">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(p.icon) + '</span>' +
      '<div><b style="font-size:15px">' + esc(p.serviceName) + '</b><div class="og-small og-muted">' + esc(p.catTitle) + '</div></div></div>';
    html += '<dl class="og-rows">';
    html += '<div class="og-rowline"><dt>العميل</dt><dd>' + esc(ses.name || '—') + '</dd></div>';
    html += '<div class="og-rowline"><dt>رقم الموبايل</dt><dd dir="ltr">' + esc(ses.phone || '—') + '</dd></div>';
    p.rows.forEach(function (r) {
      html += '<div class="og-rowline"><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd></div>';
    });
    html += '</dl>';
    if (p.total != null) {
      if (p.commission > 0) {
        html += '<div class="og-rowline"><dt>العمولة</dt><dd>' + egp(p.commission) + '</dd></div>';
      }
      html += '<div class="og-total"><span>الإجمالي المطلوب</span><b>' + egp(p.total) + '</b></div>';
    } else {
      html += '<div class="og-note">' + ic('info') + '<span>المبلغ هيتحدد من المحل ويتبعتلك على واتساب قبل التنفيذ.</span></div>';
    }
    html += '</div>';
    html += '<div class="og-note">' + ic('wa') + '<span>الطلب هيتفتح في واتساب ' + esc(s.brand) + ' كرسالة جاهزة — ابعت الرسالة عشان الطلب يوصل.</span></div>';
    html += '<div class="og-cta-bar"><button class="og-btn og-btn--wa" data-act="confirm">' + ic('wa') + 'إرسال الطلب على واتساب</button>' +
      '<button class="og-btn og-btn--ghost" data-act="edit" style="margin-top:8px">تعديل البيانات</button></div>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- done ---------------- */
  function renderDone(orderId) {
    var list = orders();
    var o = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === orderId) o = list[i];
    if (!o) return renderMissing();
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-card og-done">' +
      '<div class="og-done-ic">' + ic('check') + '</div>' +
      '<h1 class="og-h1">الطلب اتحفظ في «طلباتي»</h1>' +
      '<p class="og-sub">فاضل خطوة واحدة: افتح واتساب وابعت الرسالة الجاهزة — كده الطلب يوصل للمحل.</p>' +
      '<div class="og-code">' + esc(o.id) + '</div>' +
      '<div style="margin-top:18px"><a class="og-btn og-btn--wa" href="' + esc(waLink(orderText(o))) + '" target="_blank" rel="noopener">' + ic('wa') + 'فتح واتساب تاني</a></div>' +
      '<div style="margin-top:8px"><a class="og-btn og-btn--ghost" href="#/">العودة للرئيسية</a></div>' +
      '</div>';
    html += '<div class="og-note">' + ic('info') + '<span>لو الواتساب مفتحش، اضغط «فتح واتساب تاني». الطلب محفوظ في «طلباتي» على الجهاز ده.</span></div>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- customer orders ---------------- */
  function renderOrders() {
    var ses = session();
    var list = orders().filter(function (o) {
      return !ses || !ses.phone || digits(o.customer.phone) === digits(ses.phone);
    });
    var html = topbar({ back: true });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">طلباتي</h1><p class="og-sub">الطلبات اللي اتعملت من الجهاز ده.</p>';
    if (!list.length) {
      html += '<div class="og-empty" style="margin-top:24px">' + ic('orders') + 'مفيش طلبات لسه.<br><a href="#/" style="color:#C97F1E;font-weight:700">اختار خدمة وابدأ</a></div>';
    } else {
      html += '<div class="og-list" style="margin-top:16px">' + list.map(function (o) {
        var cls = o.status === 'done' ? 'done' : o.status === 'cancel' ? 'cancel' : 'new';
        var label = o.status === 'done' ? 'تم' : o.status === 'cancel' ? 'ملغي' : 'جديد';
        return '<div class="og-order"><div class="og-order-top"><b>' + esc(o.serviceName) + '</b>' +
          '<span class="og-pill og-pill--' + cls + '">' + label + '</span></div>' +
          '<div class="og-small">' + esc(o.catTitle) + ' · ' + esc(o.id) + '</div>' +
          '<div class="og-spread" style="margin-top:8px"><span class="og-small og-muted">' + fmtDateHTML(o.ts) + '</span>' +
          '<b style="font-size:14px">' + (o.total != null ? egp(o.total) : 'حسب المحل') + '</b></div></div>';
      }).join('') + '</div>';
    }
    html += footer() + '</div></main>';
    return html;
  }

  /* ---------------- logins ---------------- */
  function renderLogin() {
    var html = topbar({});
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-hero" style="padding:20px">' +
      '<span class="og-eyebrow">' + esc(settings().brand) + '</span>' +
      '<h1 style="font-size:22px">أهلاً بيك</h1>' +
      '<p>اكتب اسمك ورقم موبايلك، وبعدها كل خدمات المحل تحت إيدك.</p></div>';
    html += '<form class="og-form" id="login-form" novalidate>' +
      '<div class="og-field"><label for="lg_name">الاسم <span style="color:#C0392B">*</span></label>' +
      '<input class="og-input" id="lg_name" type="text" placeholder="اسمك زي ما تحب نناديك" autocomplete="name">' +
      '<div class="og-err" id="err_name" hidden></div></div>' +
      '<div class="og-field"><label for="lg_phone">رقم الموبايل <span style="color:#C0392B">*</span></label>' +
      '<input class="og-input" id="lg_phone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="tel">' +
      '<div class="og-hint">الرقم بيستخدم إن المحل يتواصل معاك بخصوص الطلب.</div>' +
      '<div class="og-err" id="err_phone" hidden></div></div>' +
      '<button class="og-btn og-btn--primary" type="submit">دخول</button>' +
      '</form>';
    html += '<div class="og-note">' + ic('lock') + '<span>بياناتك بتتحفظ على جهازك بس — مفيش تسجيل على سيرفر ومفيش دفع داخل التطبيق.</span></div>';
    html += '<div class="og-roles"><a href="#/staff">' + ic('user') + 'دخول الموظف</a><a href="#/manager">' + ic('gear') + 'دخول المدير</a></div>';
    html += '</div></main>';
    return html;
  }

  function renderRoleLogin(role) {
    var isMgr = role === 'manager';
    var html = topbar({ right: ordersBtn() });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<div class="og-review-head"><span class="og-tile-ic">' + ic(isMgr ? 'gear' : 'user') + '</span>' +
      '<div><h1 class="og-h1">دخول ' + (isMgr ? 'المدير' : 'الموظف') + '</h1>' +
      '<p class="og-sub">' + (isMgr ? 'كل الطلبات اللي جت واتنفذت.' : 'تنفيذ طلبات العملاء.') + '</p></div></div>';
    html += '<form class="og-form" id="role-form" data-role="' + role + '" novalidate>' +
      '<div class="og-field"><label for="rl_user">اسم المستخدم</label>' +
      '<input class="og-input" id="rl_user" type="text" autocomplete="username" dir="ltr"></div>' +
      '<div class="og-field"><label for="rl_pass">كلمة السر</label>' +
      '<input class="og-input" id="rl_pass" type="password" autocomplete="current-password" dir="ltr"></div>' +
      '<div class="og-err" id="err_role" hidden></div>' +
      '<button class="og-btn og-btn--dark" type="submit">دخول</button></form>';
    html += '<div class="og-note">' + ic('info') + '<span>افتراضي للتجربة: <b>' + (isMgr ? 'manager' : 'staff') + ' / 1234</b> — يتغيّر من إعدادات المدير.</span></div>';
    html += '<div class="og-roles"><a href="#/">' + ic('back') + 'رجوع لدخول العملاء</a></div>';
    html += '</div></main>';
    return html;
  }

  /* ---------------- staff ---------------- */
  function renderStaffHome() {
    var ses = session() || {};
    var all = orders().slice().sort(function (x, y) { return new Date(y.ts) - new Date(x.ts); });
    var news = all.filter(function (o) { return o.status === 'new'; });
    var done = all.filter(function (o) { return o.status === 'done'; });
    var html = topbar({ right: '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' + ic('user') + '</button>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<div class="og-spread"><div><h1 class="og-h1">طلبات العملاء</h1>' +
      '<p class="og-sub">أهلاً ' + esc(ses.name || '') + ' — نفّذ الطلب وعلّمه «تم».</p></div>' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/manager">' + ic('gear') + 'المدير</a></div>';
    html += '<div class="og-stats" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="og-stat"><span>طلبات جديدة</span><b>' + news.length + '</b></div>' +
      '<div class="og-stat"><span>تم تنفيذها</span><b>' + done.length + '</b></div></div>';
    if (!all.length) {
      html += '<div class="og-empty">' + ic('orders') + 'مفيش طلبات لسه على الجهاز ده.<br>الطلبات بتوصل كمان على واتساب المحل.</div>';
    } else {
      html += all.map(orderCard).join('');
    }
    html += '</div></main>';
    return html;
  }

  function orderCard(o) {
    var cls = o.status === 'done' ? 'done' : o.status === 'cancel' ? 'cancel' : 'new';
    var label = o.status === 'done' ? 'تم' : o.status === 'cancel' ? 'ملغي' : 'جديد';
    return '<div class="og-order-admin">' +
      '<div class="og-order-top"><div><b>' + esc(o.serviceName) + '</b>' +
      '<div class="og-small og-muted">' + esc(o.id) + ' · ' + fmtDateHTML(o.ts) + '</div></div>' +
      '<span class="og-pill og-pill--' + cls + '">' + label + '</span></div>' +
      '<div class="og-spread" style="margin-top:8px"><span class="og-small">' + esc(o.customer.name) + ' · <span dir="ltr">' + esc(o.customer.phone) + '</span></span>' +
      '<b style="font-size:14px">' + (o.total != null ? egp(o.total) : 'حسب المحل') + '</b></div>' +
      (o.executedBy ? '<div class="og-small og-muted" style="margin-top:4px">نُفّذ بواسطة: ' + esc(o.executedBy) + '</div>' : '') +
      '<details class="og-details"><summary class="og-small" style="cursor:pointer;color:#6C7B89;font-weight:700">التفاصيل</summary>' +
        '<dl class="og-rows" style="margin:8px 0 0">' + (o.fields || []).map(function (f) {
          return '<div class="og-rowline"><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
        }).join('') +
        (o.amount != null ? '<div class="og-rowline"><dt>المبلغ</dt><dd>' + egp(o.amount) + '</dd></div>' : '') +
        (o.commission > 0 ? '<div class="og-rowline"><dt>العمولة</dt><dd>' + egp(o.commission) + '</dd></div>' : '') +
        '</dl>' +
        '<div style="margin-top:10px"><a class="og-btn og-btn--ghost og-btn--sm" href="' + esc(waLink(orderText(o))) + '" target="_blank" rel="noopener">' + ic('wa') + 'إرسال على واتساب</a></div>' +
      '</details>' +
      '<div class="og-status-btns">' +
        '<button class="og-chip' + (o.status === 'new' ? ' is-on' : '') + '" data-act="status" data-id="' + esc(o.id) + '" data-val="new">جديد</button>' +
        '<button class="og-chip' + (o.status === 'done' ? ' is-on' : '') + '" data-act="status" data-id="' + esc(o.id) + '" data-val="done">تم التنفيذ</button>' +
        '<button class="og-chip' + (o.status === 'cancel' ? ' is-on' : '') + '" data-act="status" data-id="' + esc(o.id) + '" data-val="cancel">ملغي</button>' +
      '</div></div>';
  }

  /* ---------------- manager ---------------- */
  var adminState = { filter: 'all', q: '' };

  function adminOrders() {
    var list = orders().slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); });
    return list.filter(function (o) {
      if (adminState.filter !== 'all' && o.status !== adminState.filter) return false;
      if (!adminState.q) return true;
      var hay = (o.id + ' ' + o.customer.name + ' ' + o.customer.phone + ' ' + o.serviceName + ' ' + o.catTitle + ' ' + (o.executedBy || '')).toLowerCase();
      return hay.indexOf(adminState.q.toLowerCase()) !== -1;
    });
  }

  function renderManagerHome() {
    var all = orders();
    var news = all.filter(function (o) { return o.status === 'new'; }).length;
    var done = all.filter(function (o) { return o.status === 'done'; });
    var comm = done.reduce(function (a, o) { return a + Number(o.commission || 0); }, 0);
    var list = adminOrders();
    var s = settings();
    var html = topbar({ right: '<button class="og-iconbtn" data-act="logout" aria-label="خروج">' + ic('user') + '</button>' });
    html += '<main class="og-main"><div class="og-wrap">';
    html += '<div class="og-spread"><div><h1 class="og-h1">لوحة المدير</h1>' +
      '<p class="og-sub">كل الطلبات اللي جت واتنفذت، ومين نفّذها.</p></div>' +
      '<a class="og-btn og-btn--ghost og-btn--sm" href="#/manager/settings">' + ic('gear') + 'الإعدادات</a></div>';
    html += '<div class="og-banner" style="margin-top:14px">' + ic('info') +
      '<div>رقم واتساب استقبال الطلبات: <code>+' + esc(digits(s.whatsapp)) + '</code>' +
      (digits(s.whatsapp) === digits(CFG.whatsapp || '') ? ' — الرقم مؤقت (من إعدادات التطبيق).' : ' — متغيّر على الجهاز ده.') +
      '</div></div>';
    html += '<div class="og-stats">' +
      '<div class="og-stat"><span>إجمالي الطلبات</span><b>' + all.length + '</b></div>' +
      '<div class="og-stat"><span>طلبات جديدة</span><b>' + news + '</b></div>' +
      '<div class="og-stat"><span>تم تنفيذها</span><b>' + done.length + '</b></div>' +
      '<div class="og-stat"><span>عمولات محصّلة</span><b style="font-size:17px">' + egp(comm) + '</b></div>' +
      '</div>';
    html += '<div class="og-search" style="margin:6px 0 12px">' + ic('search') +
      '<input id="aq" type="search" placeholder="دوّر برقم الطلب أو اسم العميل أو الموظف" value="' + esc(adminState.q) + '"></div>';
    html += '<div class="og-filters">' + [['all', 'الكل'], ['new', 'جديد'], ['done', 'تم'], ['cancel', 'ملغي']].map(function (f) {
      return '<button class="og-chip' + (adminState.filter === f[0] ? ' is-on' : '') + '" data-act="filter" data-val="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div>';
    if (!list.length) html += '<div class="og-empty">' + ic('orders') + 'مفيش طلبات في الفلتر ده.</div>';
    else html += list.map(orderCard).join('');
    html += '</div></main>';
    return html;
  }

  function renderManagerSettings() {
    var s = settings();
    var html = topbar({ right: '<a class="og-iconbtn" href="#/manager" aria-label="رجوع">' + ic('back') + '</a>' });
    html += '<main class="og-main"><div class="og-wrap og-wrap--narrow">';
    html += '<h1 class="og-h1">إعدادات المدير</h1><p class="og-sub">كل الأرقام والنسب هنا — مفيش أي حاجة متحسبة من التطبيق لوحده.</p>';
    html += '<form class="og-settings" id="set-form">';
    html += '<div class="og-field"><label>رقم واتساب استقبال الطلبات</label>' +
      '<input class="og-input" id="st_wa" type="tel" inputmode="numeric" dir="ltr" value="' + esc(s.whatsapp) + '">' +
      '<div class="og-hint">بالصيغة الدولية بدون + (مثال: 201012345678). افتح نفس الرقم على واتساب الويب في المحل عشان الإشعار ييجي على الكمبيوتر. الرقم الافتراضي لكل الأجهزة في <b>config.js</b>.</div></div>';
    html += '<div class="og-field"><label>نسبة العمولة على المدفوعات (%)</label>' +
      '<input class="og-input" id="st_pct" type="number" min="0" step="0.5" value="' + esc(s.commissionPercent) + '">' +
      '<div class="og-hint">٠ = مفيش عمولة. لو حطيت نسبة، بتتحسب على مبلغ الطلب وتظهر في المراجعة.</div></div>';
    html += '<div class="og-field"><label>عمولة ثابتة لكل طلب (ج.م)</label>' +
      '<input class="og-input" id="st_fixed" type="number" min="0" step="0.5" value="' + esc(s.commissionFixed) + '"></div>';
    html += '<div class="og-field"><label>فئات الشحن السريع (بالجنيه، مفصولة بفاصلة)</label>' +
      '<input class="og-input" id="st_presets" type="text" dir="ltr" value="' + esc((s.rechargePresets || []).join(',')) + '"></div>';
    html += '<div class="og-field"><label>ملاحظة المنتجات</label>' +
      '<textarea class="og-textarea" id="st_store">' + esc(s.storeNote) + '</textarea></div>';
    html += '<div class="og-field"><label>كلمة سر الموظف الجديدة</label>' +
      '<input class="og-input" id="st_staff" type="password" dir="ltr" placeholder="سيبها فاضية لو مش عايز تغيّرها"></div>';
    html += '<div class="og-field"><label>كلمة سر المدير الجديدة</label>' +
      '<input class="og-input" id="st_pass" type="password" dir="ltr" placeholder="سيبها فاضية لو مش عايز تغيّرها">' +
      '<div class="og-hint">بتتحفظ على الجهاز ده — للتجربة بس، مش حماية حقيقية.</div></div>';
    html += '<button class="og-btn og-btn--primary" type="submit">حفظ الإعدادات</button>';
    html += '<a class="og-btn og-btn--ghost" href="#/manager">رجوع للوحة المدير</a>';
    html += '</form></div></main>';
    return html;
  }

  /* ---------------- router ---------------- */
  var appEl = document.getElementById('app');
  var homeQuery = '';

  function currentParts() {
    return (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  }

  function render() {
    var parts = currentParts();
    var view = parts[0] || 'home';
    var ses = session();
    var role = ses ? (ses.role || 'customer') : null;
    var html;
    if (view === 'manager' || view === 'admin') {
      if (role !== 'manager') html = renderRoleLogin('manager');
      else html = parts[1] === 'settings' ? renderManagerSettings() : renderManagerHome();
    } else if (view === 'staff') {
      if (role !== 'staff' && role !== 'manager') html = renderRoleLogin('staff');
      else html = renderStaffHome();
    } else if (!ses || role !== 'customer') {
      if (role === 'staff') { location.hash = '#/staff'; return; }
      if (role === 'manager') { location.hash = '#/manager'; return; }
      html = renderLogin();
    } else if (view === 'home' || view === 'login') {
      html = renderHome(homeQuery);
    } else if (view === 'cat') {
      html = renderCat(parts[1]);
    } else if (view === 'svc') {
      html = renderService(parts[1], parts[2]);
    } else if (view === 'review') {
      html = renderReview();
    } else if (view === 'done') {
      html = renderDone(parts[1]);
    } else if (view === 'orders') {
      html = renderOrders();
    } else {
      html = renderMissing();
    }
    appEl.innerHTML = html;
    var q = document.getElementById('q');
    if (q && homeQuery) { q.focus(); try { q.setSelectionRange(homeQuery.length, homeQuery.length); } catch (e) {} }
    var aq = document.getElementById('aq');
    if (aq && adminState.q) { aq.focus(); try { aq.setSelectionRange(adminState.q.length, adminState.q.length); } catch (e) {} }
  }

  function showFieldErrors(errors) {
    var nodes = document.querySelectorAll('[data-err]');
    for (var i = 0; i < nodes.length; i++) { nodes[i].hidden = true; nodes[i].textContent = ''; }
    var inputs = document.querySelectorAll('.og-input, .og-select, .og-textarea');
    for (var j = 0; j < inputs.length; j++) inputs[j].classList.remove('is-err');
    var first = null;
    Object.keys(errors).forEach(function (k) {
      var e = document.querySelector('[data-err="' + k + '"]');
      if (e) { e.textContent = errors[k]; e.hidden = false; }
      var inp = document.getElementById('f_' + k);
      if (inp) { inp.classList.add('is-err'); if (!first) first = inp; }
    });
    if (first && first.focus) first.focus();
  }

  function goReview(catId, svcId) {
    var r = collectForm(catId, svcId);
    if (Object.keys(r.errors).length) { showFieldErrors(r.errors); toast('فيه بيانات ناقصة'); return; }
    draftSave({ catId: catId, svcId: svcId, values: r.values });
    location.hash = '#/review';
  }

  function confirmOrder() {
    var d = read(K.draft, null);
    if (!d || !d.catId) { toast('مفيش طلب'); return; }
    var p = buildPreview(d.catId, d.svcId, d.values);
    var ses = session();
    var list = orders();
    var o = {
      id: 'OG-' + (1001 + list.length),
      ts: nowISO(),
      customer: { name: ses.name, phone: ses.phone },
      catId: p.catId, catTitle: p.catTitle, serviceId: p.serviceId, serviceName: p.serviceName,
      fields: p.rows.filter(function (r) { return !r.strong; }).map(function (r) { return { label: r.label, value: r.value }; }),
      note: p.note || '', amount: p.amount, commission: p.commission, total: p.total,
      status: 'new'
    };
    list.unshift(o);
    saveOrders(list);
    write(K.draft, null);
    var url = waLink(orderText(o));
    try { window.open(url, '_blank'); } catch (e) {}
    location.hash = '#/done/' + o.id;
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var seg = e.target.closest('[data-seg] button');
    if (seg) {
      var wrap = seg.parentElement;
      var hidden = wrap.parentElement.querySelector('input[type="hidden"]');
      Array.prototype.forEach.call(wrap.querySelectorAll('button'), function (b) { b.classList.remove('is-on'); });
      seg.classList.add('is-on');
      if (hidden) hidden.value = seg.getAttribute('data-val');
      return;
    }
    var chip = e.target.closest('[data-chips] button');
    if (chip) {
      var key = chip.parentElement.getAttribute('data-chips');
      var input = document.getElementById('f_' + key);
      Array.prototype.forEach.call(chip.parentElement.querySelectorAll('button'), function (b) { b.classList.remove('is-on'); });
      chip.classList.add('is-on');
      if (input) { input.value = chip.getAttribute('data-val'); input.classList.remove('is-err'); }
      return;
    }
    var act = e.target.closest('[data-act]');
    if (!act) return;
    var a = act.getAttribute('data-act');
    if (a === 'back') { if (history.length > 1) history.back(); else location.hash = '#/'; return; }
    if (a === 'to-review') { goReview(act.getAttribute('data-cat'), act.getAttribute('data-svc')); return; }
    if (a === 'edit') { var d = read(K.draft, null); if (d) location.hash = '#/svc/' + d.catId + '/' + d.svcId; else location.hash = '#/'; return; }
    if (a === 'confirm') { confirmOrder(); return; }
    if (a === 'filter') { adminState.filter = act.getAttribute('data-val'); render(); return; }
    if (a === 'status') {
      var id = act.getAttribute('data-id'), val = act.getAttribute('data-val');
      var who = (session() || {}).name || '';
      var list = orders().map(function (o) {
        if (o.id === id) {
          o.status = val;
          if (val === 'done') { o.executedBy = who; o.executedAt = nowISO(); }
        }
        return o;
      });
      saveOrders(list);
      toast(val === 'done' ? 'تم تعليم الطلب كمنفّذ' : val === 'cancel' ? 'الطلب اتلغى' : 'الطلب رجع جديد');
      render();
      return;
    }
    if (a === 'logout') {
      saveSession(null);
      adminState = { filter: 'all', q: '' };
      location.hash = '#/login';
      render();
      return;
    }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    e.preventDefault();
    if (f.id === 'login-form') {
      var name = (document.getElementById('lg_name').value || '').trim();
      var phone = (document.getElementById('lg_phone').value || '').trim();
      var ok = true;
      if (name.length < 2) { var en = document.getElementById('err_name'); en.textContent = 'اكتب اسمك'; en.hidden = false; ok = false; }
      else { document.getElementById('err_name').hidden = true; }
      if (!isMobile(phone)) { var ep = document.getElementById('err_phone'); ep.textContent = 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015'; ep.hidden = false; ok = false; }
      else { document.getElementById('err_phone').hidden = true; }
      if (!ok) return;
      saveSession({ role: 'customer', name: name, phone: digits(phone) });
      toast('أهلاً ' + name);
      render();
      return;
    }
    if (f.id === 'role-form') {
      var role = f.getAttribute('data-role');
      var cfg = settings();
      var u = (document.getElementById('rl_user').value || '').trim();
      var pw = document.getElementById('rl_pass').value || '';
      var wantU = role === 'manager' ? cfg.managerUser : cfg.staffUser;
      var wantP = role === 'manager' ? cfg.managerPass : cfg.staffPass;
      if (u !== wantU || pw !== wantP) {
        var er = document.getElementById('err_role');
        er.textContent = 'اسم المستخدم أو كلمة السر غلط';
        er.hidden = false;
        return;
      }
      saveSession({ role: role, name: role === 'manager' ? 'المدير' : 'الموظف', phone: '' });
      adminState = { filter: 'all', q: '' };
      location.hash = role === 'manager' ? '#/manager' : '#/staff';
      render();
      return;
    }
    if (f.id === 'set-form') {
      var presets = (document.getElementById('st_presets').value || '')
        .split(',').map(function (x) { return Number(String(x).trim()); })
        .filter(function (n) { return n > 0; });
      var patch = {
        whatsapp: digits(document.getElementById('st_wa').value),
        commissionPercent: Number(document.getElementById('st_pct').value || 0),
        commissionFixed: Number(document.getElementById('st_fixed').value || 0),
        rechargePresets: presets.length ? presets : DEFAULT_SETTINGS.rechargePresets,
        storeNote: document.getElementById('st_store').value || DEFAULT_SETTINGS.storeNote
      };
      var np = document.getElementById('st_pass').value;
      if (np) patch.managerPass = np;
      var nsp = document.getElementById('st_staff').value;
      if (nsp) patch.staffPass = nsp;
      saveSettings(patch);
      toast('الإعدادات اتحفظت');
      location.hash = '#/admin';
      render();
      return;
    }
    if (f.id === 'svc-form') {
      var parts = currentParts();
      if (parts[0] === 'svc') goReview(parts[1], parts[2]);
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { homeQuery = e.target.value; render(); return; }
    if (e.target.id === 'aq') { adminState.q = e.target.value; render(); return; }
    if (e.target.type === 'number' && e.target.id.indexOf('f_') === 0) {
      var chips = e.target.parentElement.parentElement.querySelector('[data-chips]');
      if (chips) Array.prototype.forEach.call(chips.querySelectorAll('button'), function (b) { b.classList.remove('is-on'); });
    }
  });

  window.addEventListener('hashchange', render);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  render();
})();
