import { useEffect, useSyncExternalStore, type ReactNode } from "react";

// Order matters: every DICT entry lists its text in this order.
export const LANGS = ["id", "en", "ms", "ar", "zh"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_META: Record<Lang, { label: string; code: string; locale: string; htmlLang: string; dir: "ltr" | "rtl" }> = {
  id: { label: "Indonesia", code: "ID", locale: "id-ID", htmlLang: "id", dir: "ltr" },
  en: { label: "English", code: "EN", locale: "en-US", htmlLang: "en", dir: "ltr" },
  ms: { label: "Melayu", code: "MS", locale: "ms-MY", htmlLang: "ms", dir: "ltr" },
  ar: { label: "العربية", code: "AR", locale: "ar-u-nu-latn", htmlLang: "ar", dir: "rtl" },
  zh: { label: "中文", code: "中文", locale: "zh-CN", htmlLang: "zh-Hans", dir: "ltr" },
};

type Entry = readonly [id: string, en: string, ms: string, ar: string, zh: string];

export const DICT = {
  nav_dashboard: ["Dashboard", "Dashboard", "Papan Pemuka", "لوحة التحكم", "控制台"],
  nav_create: ["Create", "Create", "Cipta", "إنشاء", "创作"],
  nav_video: ["Video Generator", "Video Generator", "Penjana Video", "مولّد الفيديو", "视频生成"],
  nav_image: ["Image Generator", "Image Generator", "Penjana Imej", "مولّد الصور", "图片生成"],
  nav_gallery: ["Galeri", "Gallery", "Galeri", "المعرض", "作品库"],
  nav_assets: ["Aset", "Assets", "Aset", "الملفات", "素材"],
  nav_favorites: ["Favorit", "Favorites", "Kegemaran", "المفضلة", "收藏"],
  nav_projects: ["Projects", "Projects", "Projek", "المشاريع", "项目"],
  nav_credits: ["Kredit", "Credits", "Kredit", "الرصيد", "点数"],
  nav_affiliate: ["Affiliate", "Affiliate", "Afiliasi", "برنامج الإحالة", "推广联盟"],
  nav_settings: ["Settings", "Settings", "Tetapan", "الإعدادات", "设置"],
  nav_api: ["API", "API", "API", "API", "API"],
  sidebar_menu: ["Menu", "Menu", "Menu", "القائمة", "菜单"],
  expand_aria: ["Buka sidebar", "Expand sidebar", "Buka bar sisi", "فتح الشريط الجانبي", "展开侧边栏"],
  api_subtitle: ["Dokumentasi dan koneksi API key", "Documentation and API key connection", "Dokumentasi dan sambungan kunci API", "التوثيق والاتصال بمفتاح API", "文档与 API 密钥连接"],
  api_pending_title: ["Panduan API segera hadir", "API guide coming soon", "Panduan API akan datang", "دليل API قريبًا", "API 指南即将推出"],
  api_pending_text: ["Halaman ini disiapkan untuk dokumentasi dan panduan koneksi menggunakan API key. Panduan akan ditambahkan setelah tersedia.", "This page is reserved for documentation and connecting with an API key. The guide will be added when available.", "Halaman ini disediakan untuk dokumentasi dan panduan sambungan menggunakan kunci API. Panduan akan ditambah apabila tersedia.", "هذه الصفحة مخصصة للتوثيق ودليل الاتصال باستخدام مفتاح API. سيُضاف الدليل عند توفره.", "此页面用于文档及 API 密钥连接指南。指南将在准备好后添加。"],
  collapse: ["Ciutkan", "Collapse", "Kecilkan", "طيّ", "收起"],
  collapse_aria: ["Ciutkan sidebar", "Collapse sidebar", "Kecilkan bar sisi", "طيّ الشريط الجانبي", "收起侧边栏"],
  lang_aria: ["Ganti bahasa", "Change language", "Tukar bahasa", "تغيير اللغة", "切换语言"],
  login: ["Masuk", "Log in", "Log masuk", "تسجيل الدخول", "登录"],
  signup: ["Daftar", "Sign up", "Daftar", "إنشاء حساب", "注册"],
  topup: ["Top up", "Top up", "Tambah nilai", "شحن الرصيد", "充值"],
  google_in: ["Masuk dengan Google", "Sign in with Google", "Log masuk dengan Google", "تسجيل الدخول باستخدام Google", "使用 Google 账号登录"],
  google_up: ["Daftar dengan Google", "Sign up with Google", "Daftar dengan Google", "التسجيل باستخدام Google", "使用 Google 账号注册"],
  auth_title_in: ["Selamat datang kembali", "Welcome back", "Selamat kembali", "مرحبًا بعودتك", "欢迎回来"],
  auth_title_up: ["Mulai berkarya", "Start creating", "Mula berkarya", "ابدأ الإبداع", "开始创作"],
  auth_sub: ["Wujudkan setiap ide menjadi karya visual yang memukau.", "Turn every idea into stunning visual work.", "Jadikan setiap idea karya visual yang memukau.", "حوّل كل فكرة إلى عمل بصري مذهل.", "让每个创意都化为惊艳的视觉作品。"],
  auth_soon: ["Login Google segera aktif.", "Google sign-in is coming soon.", "Log masuk Google akan aktif tidak lama lagi.", "تسجيل الدخول عبر Google سيتوفر قريبًا.", "Google 登录即将开放。"],
  hero_title: ["Create Beyond Imagination.", "Create Beyond Imagination.", "Create Beyond Imagination.", "Create Beyond Imagination.", "Create Beyond Imagination."],
  hero_sub: ["Studio AI untuk video dan gambar sinematik. Pilih alat, wujudkan idemu.", "An AI studio for cinematic video and images. Pick a tool, bring your idea to life.", "Studio AI untuk video dan imej sinematik. Pilih alat, realisasikan idea anda.", "استوديو ذكاء اصطناعي للفيديو والصور السينمائية. اختر أداتك وحوّل فكرتك إلى واقع.", "打造电影感视频与图片的 AI 工作室。选择工具，让创意成真。"],
  start: ["Mulai membuat", "Start creating", "Mula mencipta", "ابدأ الإنشاء", "开始创作"],
  explore: ["Lihat galeri", "Explore gallery", "Lihat galeri", "تصفّح المعرض", "浏览作品库"],
  tools: ["Alat kreatif", "Creative tools", "Alat kreatif", "أدوات الإبداع", "创作工具"],
  models: ["Model video", "Video models", "Model video", "نماذج الفيديو", "视频模型"],
  model_selected: ["Terpilih", "Selected", "Dipilih", "محدد", "已选择"],
  server: ["Server", "Server", "Pelayan", "الخادم", "服务器"],
  server_number: ["Server {n}", "Server {n}", "Pelayan {n}", "الخادم {n}", "服务器 {n}"],
  tool_video_text: ["Teks & gambar jadi video sinematik", "Turn text and images into cinematic video", "Teks & imej menjadi video sinematik", "حوّل النص والصور إلى فيديو سينمائي", "将文字和图片变成电影感视频"],
  soon: ["Segera hadir", "Coming soon", "Akan datang", "قريبًا", "即将推出"],
  n_results: ["{n} hasil tersimpan", "{n} results saved", "{n} hasil disimpan", "{n} نتيجة محفوظة", "已保存 {n} 个作品"],
  n_files: ["{n} file diunggah", "{n} files uploaded", "{n} fail dimuat naik", "{n} ملف مرفوع", "已上传 {n} 个文件"],
  prompt_upto: ["Prompt hingga {n} karakter", "Prompts up to {n} characters", "Prompt sehingga {n} aksara", "وصف حتى {n} حرف", "提示词最多 {n} 个字符"],
  no_available: ["Tidak ada model yang tersedia.", "No models are available.", "Tiada model yang tersedia.", "لا توجد نماذج متاحة.", "没有可用的模型。"],
  available: ["Tersedia", "Available", "Tersedia", "متاح", "可用"],
  waiting_api: ["Menunggu API", "Waiting for API", "Menunggu API", "بانتظار الربط", "等待接入"],
  create_sub: ["Apa yang ingin kamu buat hari ini?", "What do you want to make today?", "Apa yang anda mahu cipta hari ini?", "ماذا تريد أن تنشئ اليوم؟", "今天想创作什么？"],
  video: ["Video", "Video", "Video", "فيديو", "视频"],
  image: ["Gambar", "Image", "Imej", "صورة", "图片"],
  audio: ["Audio", "Audio", "Audio", "صوت", "音频"],
  create_video_text: ["Teks atau gambar menjadi video.", "Text or images into video.", "Teks atau imej menjadi video.", "حوّل النص أو الصور إلى فيديو.", "将文字或图片生成视频。"],
  video_sub: ["Pilih model, tulis prompt, lalu generate.", "Pick a model, write a prompt, then generate.", "Pilih model, tulis prompt, kemudian jana.", "اختر نموذجًا، اكتب الوصف، ثم أنشئ.", "选择模型，输入提示词，然后生成。"],
  ratio: ["Rasio aspek", "Aspect ratio", "Nisbah aspek", "نسبة العرض إلى الارتفاع", "画面比例"],
  resolution: ["Resolusi", "Resolution", "Resolusi", "الدقة", "分辨率"],
  duration: ["Durasi", "Duration", "Tempoh", "المدة", "时长"],
  generation_mode: ["Mode generator", "Generation mode", "Mod penjanaan", "وضع الإنشاء", "生成模式"],
  mode_text_video: ["Teks to Video", "Text to Video", "Teks ke Video", "نص إلى فيديو", "文生视频"],
  mode_frame_video: ["Frame to Video", "Frame to Video", "Bingkai ke Video", "إطار إلى فيديو", "首帧生成视频"],
  mode_reference_video: ["Reference to Video", "Reference to Video", "Rujukan ke Video", "مرجع إلى فيديو", "参考图生成视频"],
  frame_start_image: ["Gambar awal video", "Starting frame", "Imej awal video", "صورة البداية", "首帧图片"],
  frame_start_hint: ["Wajib 1 gambar sebagai awal video", "1 image required as the starting frame", "Wajib 1 imej sebagai bingkai awal", "صورة واحدة مطلوبة كإطار أول", "需要 1 张图片作为首帧"],
  reference_images: ["Gambar referensi", "Reference images", "Imej rujukan", "الصور المرجعية", "参考图片"],
  reference_images_hint: ["Hingga {n} gambar", "Up to {n} images", "Sehingga {n} imej", "حتى {n} صورة", "最多 {n} 张图片"],
  seconds: ["{n} detik", "{n} sec", "{n} saat", "{n} ثانية", "{n} 秒"],
  est_cost: ["Estimasi biaya", "Estimated cost", "Anggaran kos", "التكلفة التقديرية", "预计消耗"],
  n_credits: ["{n} kredit", "{n} credits", "{n} kredit", "{n} رصيد", "{n} 点数"],
  generate: ["Generate", "Generate", "Jana", "إنشاء", "生成"],
  not_connected: ["{name} belum terhubung. API model akan dipasang nanti; prompt kamu tetap tersimpan di sini.", "{name} isn't connected yet. The model will be connected later; your prompt stays here.", "{name} belum disambungkan. API model akan dipasang kemudian; prompt anda kekal di sini.", "{name} غير متصل بعد. سيتم ربط النموذج لاحقًا، وسيبقى وصفك محفوظًا هنا.", "{name} 尚未接入。模型稍后接入，你的提示词会保留在这里。"],
  prompt_ph: ["Jelaskan apa yang ingin kamu buat…", "Describe what you want to create…", "Terangkan apa yang anda mahu cipta…", "صِف ما تريد إنشاءه…", "描述你想创作的内容…"],
  copy: ["Salin", "Copy", "Salin", "نسخ", "复制"],
  clear: ["Hapus", "Clear", "Padam", "مسح", "清空"],
  prompt_copied: ["Prompt disalin", "Prompt copied", "Prompt disalin", "تم نسخ الوصف", "提示词已复制"],
  references: ["Referensi", "References", "Rujukan", "المراجع", "参考素材"],
  drop_or: ["Seret file ke sini atau", "Drag files here or", "Seret fail ke sini atau", "اسحب الملفات إلى هنا أو", "将文件拖到此处，或"],
  choose_file: ["Pilih file", "Choose files", "Pilih fail", "اختر ملفات", "选择文件"],
  pick_assets: ["Pilih dari Aset", "Choose from Assets", "Pilih daripada Aset", "اختر من الملفات", "从素材中选择"],
  no_match_assets: ["Belum ada aset yang cocok.", "No matching assets yet.", "Tiada aset yang sepadan lagi.", "لا توجد ملفات مناسبة بعد.", "暂无可用素材。"],
  use_assets: ["Gunakan aset", "Use assets", "Guna aset", "استخدام الملفات", "使用素材"],
  use_n_assets: ["Gunakan {n} aset", "Use {n} assets", "Guna {n} aset", "استخدام {n} ملف", "使用 {n} 个素材"],
  unsupported: ["{name}: jenis file tidak didukung", "{name}: file type not supported", "{name}: jenis fail tidak disokong", "{name}: نوع الملف غير مدعوم", "{name}：不支持的文件类型"],
  too_big: ["{name}: ukuran melebihi 50 MB", "{name}: larger than 50 MB", "{name}: saiz melebihi 50 MB", "{name}: الحجم يتجاوز 50 ميغابايت", "{name}：文件超过 50 MB"],
  remove_ref: ["Hapus referensi", "Remove reference", "Buang rujukan", "إزالة المرجع", "移除参考素材"],
  ref_image_n: ["image{n}", "image{n}", "image{n}", "image{n}", "image{n}"],
  ref_video_n: ["video{n}", "video{n}", "video{n}", "video{n}", "video{n}"],
  ref_audio_n: ["audio{n}", "audio{n}", "audio{n}", "audio{n}", "audio{n}"],
  preview_ref: ["Preview {name}", "Preview {name}", "Pratonton {name}", "معاينة {name}", "预览 {name}"],
  image_sub: ["Model gambar belum dipilih — segera hadir.", "The image model hasn't been chosen yet — coming soon.", "Model imej belum dipilih — akan datang.", "لم يُحدَّد نموذج الصور بعد — قريبًا.", "图片模型尚未确定，即将推出。"],
  gallery_sub: ["Semua hasil generate kamu masuk ke sini.", "Everything you generate lands here.", "Semua hasil janaan anda masuk ke sini.", "كل ما تنشئه يظهر هنا.", "你生成的所有作品都在这里。"],
  all: ["Semua", "All", "Semua", "الكل", "全部"],
  search_prompt: ["Cari prompt", "Search prompts", "Cari prompt", "ابحث في الأوصاف", "搜索提示词"],
  sort: ["Urutkan", "Sort", "Susun", "ترتيب", "排序"],
  newest: ["Terbaru", "Newest", "Terbaharu", "الأحدث", "最新"],
  oldest: ["Terlama", "Oldest", "Terlama", "الأقدم", "最早"],
  no_results: ["Belum ada hasil", "No results yet", "Belum ada hasil", "لا توجد نتائج بعد", "暂无作品"],
  no_results_text: ["Video dan gambar yang kamu generate akan muncul di sini.", "Videos and images you generate will appear here.", "Video dan imej yang anda jana akan muncul di sini.", "ستظهر هنا الفيديوهات والصور التي تنشئها.", "你生成的视频和图片会显示在这里。"],
  make_video: ["Buat video", "Make a video", "Cipta video", "أنشئ فيديو", "生成视频"],
  result: ["Hasil", "Result", "Hasil", "النتيجة", "作品"],
  copy_prompt: ["Salin Prompt", "Copy prompt", "Salin Prompt", "نسخ الوصف", "复制提示词"],
  favorite: ["Favorit", "Favorite", "Kegemaran", "مفضلة", "收藏"],
  unfavorite: ["Hapus Favorit", "Remove favorite", "Buang Kegemaran", "إزالة من المفضلة", "取消收藏"],
  download: ["Unduh", "Download", "Muat turun", "تنزيل", "下载"],
  remake: ["Buat Ulang", "Recreate", "Cipta Semula", "إعادة الإنشاء", "重新生成"],
  delete: ["Hapus", "Delete", "Padam", "حذف", "删除"],
  confirm_del_result: ["Hapus hasil ini?", "Delete this result?", "Padam hasil ini?", "هل تريد حذف هذه النتيجة؟", "确定删除这个作品吗？"],
  assets_sub: ["File yang kamu unggah, siap dipakai sebagai referensi.", "Files you upload, ready to use as references.", "Fail yang anda muat naik, sedia digunakan sebagai rujukan.", "الملفات التي ترفعها، جاهزة للاستخدام كمراجع.", "你上传的文件，可直接用作参考素材。"],
  upload: ["Unggah", "Upload", "Muat naik", "رفع", "上传"],
  no_assets: ["Belum ada aset", "No assets yet", "Belum ada aset", "لا توجد ملفات بعد", "暂无素材"],
  no_assets_text: ["Unggah gambar, video, atau audio. File disimpan 3 hari.", "Upload images, video or audio. Files are kept for 3 days.", "Muat naik imej, video atau audio. Fail disimpan selama 3 hari.", "ارفع صورًا أو فيديو أو ملفات صوتية. تُحفظ الملفات لمدة 3 أيام.", "上传图片、视频或音频。文件保存 3 天。"],
  del_asset: ["Hapus aset", "Delete asset", "Padam aset", "حذف الملف", "删除素材"],
  confirm_del_asset: ["Hapus aset ini?", "Delete this asset?", "Padam aset ini?", "هل تريد حذف هذا الملف؟", "确定删除这个素材吗？"],
  exp_done: ["File sudah kedaluwarsa", "File has expired", "Fail telah tamat tempoh", "انتهت صلاحية الملف", "文件已过期"],
  exp_days: ["Kedaluwarsa dalam {n} hari", "Expires in {n} day(s)", "Tamat tempoh dalam {n} hari", "تنتهي الصلاحية خلال {n} يوم", "{n} 天后过期"],
  exp_hours: ["Kedaluwarsa dalam {n} jam", "Expires in {n} hour(s)", "Tamat tempoh dalam {n} jam", "تنتهي الصلاحية خلال {n} ساعة", "{n} 小时后过期"],
  fav_sub: ["Hasil yang kamu tandai.", "Results you've marked.", "Hasil yang anda tandai.", "النتائج التي ميّزتها.", "你标记的作品。"],
  no_fav: ["Belum ada favorit", "No favorites yet", "Belum ada kegemaran", "لا توجد مفضلات بعد", "暂无收藏"],
  no_fav_text: ["Tandai hasil di Galeri untuk menyimpannya di sini.", "Mark results in the Gallery to keep them here.", "Tandai hasil di Galeri untuk menyimpannya di sini.", "ميّز النتائج في المعرض لحفظها هنا.", "在作品库中标记作品，即可保存到这里。"],
  no_projects: ["Belum ada proyek", "No projects yet", "Belum ada projek", "لا توجد مشاريع بعد", "暂无项目"],
  no_projects_text: ["Kelompokkan hasil dan aset ke dalam proyek.", "Group results and assets into projects.", "Kumpulkan hasil dan aset ke dalam projek.", "نظّم النتائج والملفات في مشاريع.", "将作品和素材归入项目。"],
  billing_title: ["Top up Kredit", "Top up credits", "Tambah Nilai Kredit", "شحن الرصيد", "充值点数"],
  billing_sub: ["Saldo kamu: 0 kredit · Bayar dengan QRIS atau Binance/USDT", "Your balance: 0 credits · Pay with QRIS or Binance/USDT", "Baki anda: 0 kredit · Bayar dengan QRIS atau Binance/USDT", "رصيدك: 0 · ادفع عبر QRIS أو Binance/USDT", "当前余额：0 点数 · 支持 QRIS 或 Binance/USDT 支付"],
  best_value: ["Paling hemat", "Best value", "Paling jimat", "الأكثر توفيرًا", "最超值"],
  credits_word: ["kredit", "credits", "kredit", "رصيد", "点数"],
  bonus: ["+{n} bonus", "+{n} bonus", "+{n} bonus", "+{n} إضافي", "+{n} 赠送"],
  pack_save: ["Hemat {n}%", "Save {n}%", "Jimat {n}%", "وفّر {n}%", "省 {n}%"],
  pack_base: ["{n} kredit dasar", "{n} base credits", "{n} kredit asas", "{n} رصيد أساسي", "{n} 基础点数"],
  per_credit: ["≈ Rp {n} / kredit", "≈ Rp {n} / credit", "≈ Rp {n} / kredit", "≈ Rp {n} / رصيد", "≈ Rp {n} / 点数"],
  per_credit_usd: ["≈ ${n} / kredit", "≈ ${n} / credit", "≈ ${n} / kredit", "≈ ${n} / رصيد", "≈ ${n} / 点数"],
  pay_method: ["Metode pembayaran", "Payment method", "Kaedah pembayaran", "طريقة الدفع", "支付方式"],
  method_qris: ["QRIS", "QRIS", "QRIS", "QRIS", "QRIS"],
  method_qris_note: ["Bayar dalam Rupiah (Rp)", "Pay in Rupiah (Rp)", "Bayar dalam Rupiah (Rp)", "ادفع بالروبية (Rp)", "以印尼盾 (Rp) 支付"],
  method_binance: ["Binance", "Binance", "Binance", "Binance", "Binance"],
  method_binance_note: ["Bayar dalam Dolar AS ($)", "Pay in US Dollars ($)", "Bayar dalam Dolar AS ($)", "ادفع بالدولار الأمريكي ($)", "以美元 ($) 支付"],
  rate_note: ["Kurs saat ini: $1 = Rp {n}", "Current rate: $1 = Rp {n}", "Kadar semasa: $1 = Rp {n}", "سعر الصرف الحالي: $1 = Rp {n}", "当前汇率：$1 = Rp {n}"],
  pay_binance: ["Bayar lewat Binance Pay (USDT)", "Pay with Binance Pay (USDT)", "Bayar melalui Binance Pay (USDT)", "ادفع عبر Binance Pay (USDT)", "通过 Binance Pay (USDT) 付款"],
  all_models: ["Semua model video dan gambar", "All video and image models", "Semua model video dan imej", "جميع نماذج الفيديو والصور", "所有视频和图片模型"],
  pay_qris: ["Bayar lewat aplikasi QRIS atau m-banking apa pun", "Pay with any QRIS or mobile banking app", "Bayar melalui mana-mana aplikasi QRIS atau perbankan mudah alih", "ادفع عبر أي تطبيق QRIS أو تطبيق مصرفي", "可用任意 QRIS 或手机银行应用付款"],
  auto_credit: ["Kredit masuk otomatis setelah bayar", "Credits are added automatically after payment", "Kredit masuk secara automatik selepas bayar", "يُضاف الرصيد تلقائيًا بعد الدفع", "付款后点数自动到账"],
  refund_fail: ["Kredit kembali jika generate gagal", "Credits are returned if a generation fails", "Kredit dipulangkan jika penjanaan gagal", "يُعاد الرصيد إذا فشل الإنشاء", "生成失败时退还点数"],
  faq_title: ["Pertanyaan umum (FAQ)", "Frequently asked questions (FAQ)", "Soalan lazim (FAQ)", "الأسئلة الشائعة", "常见问题 (FAQ)"],
  faq_sub: ["Jawaban singkat untuk hal yang paling sering ditanyakan.", "Short answers to the things people ask most.", "Jawapan ringkas untuk perkara yang paling kerap ditanya.", "إجابات قصيرة لأكثر الأسئلة تكرارًا.", "最常被问到的问题的简短解答。"],
  faq_q1: ["Apa itu AFA Tech Studio?", "What is AFA Tech Studio?", "Apakah AFA Tech Studio?", "ما هو AFA Tech Studio؟", "AFA Tech Studio 是什么？"],
  faq_a1: ["Studio AI untuk membuat video (Motion Transfer, AI Video dari gambar referensi, dan AI Lip Sync) serta gambar (Text to Image dan Image to Image) dalam satu tempat.", "An AI studio for making videos (Motion Transfer, AI Video from reference images, and AI Lip Sync) and images (Text to Image and Image to Image) in one place.", "Studio AI untuk menghasilkan video (Motion Transfer, AI Video daripada imej rujukan, dan AI Lip Sync) serta imej (Text to Image dan Image to Image) di satu tempat.", "استوديو ذكاء اصطناعي لإنشاء الفيديو (Motion Transfer وAI Video من صور مرجعية وAI Lip Sync) والصور (Text to Image وImage to Image) في مكان واحد.", "一站式 AI 工作室，可制作视频（Motion Transfer、基于参考图的 AI Video、AI Lip Sync）和图片（Text to Image、Image to Image）。"],
  faq_q2: ["Bagaimana cara mulai?", "How do I get started?", "Bagaimana cara bermula?", "كيف أبدأ؟", "如何开始？"],
  faq_a2: ["Klik Mulai sekarang, masuk dengan akun Google, top up kredit, lalu pilih alat yang ingin dipakai dan mulai buat.", "Click Start now, sign in with your Google account, top up credits, then pick the tool you want and start creating.", "Klik Mula sekarang, log masuk dengan akaun Google, tambah nilai kredit, kemudian pilih alat yang ingin digunakan dan mula mencipta.", "انقر على ابدأ الآن، سجّل الدخول بحساب Google، اشحن الرصيد، ثم اختر الأداة التي تريدها وابدأ الإنشاء.", "点击“立即开始”，使用 Google 账号登录，充值点数，然后选择想用的工具开始创作。"],
  faq_q3: ["Bagaimana sistem kredit bekerja?", "How do credits work?", "Bagaimana sistem kredit berfungsi?", "كيف يعمل نظام الرصيد؟", "点数是如何运作的？"],
  faq_a3: ["Kamu bayar sesuai pemakaian. Kredit dipakai bersama di semua alat video dan gambar, dan top up mulai Rp 10.000.", "You pay for what you use. Credits are shared across all video and image tools, and top ups start at Rp 10.000.", "Anda bayar mengikut penggunaan. Kredit dikongsi di semua alat video dan imej, dan tambah nilai bermula dari Rp 10.000.", "تدفع حسب الاستخدام. الرصيد مشترك بين جميع أدوات الفيديو والصور، والشحن يبدأ من Rp 10.000.", "按使用量付费。点数在所有视频和图片工具中通用，充值最低 Rp 10.000。"],
  faq_q4: ["Bagaimana cara top up?", "How do I top up?", "Bagaimana cara tambah nilai?", "كيف أشحن الرصيد؟", "如何充值？"],
  faq_a4: ["Top up lewat QRIS. Kamu bisa membayar dari aplikasi bank atau e-wallet apa pun yang mendukung QRIS.", "Top up with QRIS. You can pay from any bank app or e-wallet that supports QRIS.", "Tambah nilai melalui QRIS. Anda boleh membayar daripada mana-mana aplikasi bank atau e-dompet yang menyokong QRIS.", "اشحن عبر QRIS. يمكنك الدفع من أي تطبيق مصرفي أو محفظة إلكترونية تدعم QRIS.", "通过 QRIS 充值。可使用任何支持 QRIS 的银行应用或电子钱包付款。"],
  faq_q5: ["Bagaimana jika proses generate gagal?", "What if a generation fails?", "Bagaimana jika proses penjanaan gagal?", "ماذا لو فشلت عملية الإنشاء؟", "如果生成失败怎么办？"],
  faq_a5: ["Jika proses generate gagal, kredit yang terpakai dikembalikan ke akunmu.", "If a generation fails, the credits it used are returned to your account.", "Jika proses penjanaan gagal, kredit yang digunakan dipulangkan ke akaun anda.", "إذا فشلت عملية الإنشاء، يُعاد الرصيد المستخدم إلى حسابك.", "如果生成失败，已消耗的点数会退回到你的账户。"],
  faq_q6: ["Model gambar apa saja yang tersedia?", "Which image models are available?", "Model imej apa yang tersedia?", "ما نماذج الصور المتاحة؟", "有哪些图片模型可用？"],
  faq_a6: ["Nano Banana, GPT Image, dan Seedream, untuk Text to Image maupun Image to Image.", "Nano Banana, GPT Image, and Seedream, for both Text to Image and Image to Image.", "Nano Banana, GPT Image, dan Seedream, untuk Text to Image mahupun Image to Image.", "Nano Banana وGPT Image وSeedream، لكل من Text to Image وImage to Image.", "Nano Banana、GPT Image 和 Seedream，支持 Text to Image 与 Image to Image。"],
  pay_soon: ["Pembayaran QRIS dan Binance/USDT segera aktif.", "QRIS and Binance/USDT payments are coming soon.", "Pembayaran QRIS dan Binance/USDT akan aktif tidak lama lagi.", "الدفع عبر QRIS و Binance/USDT سيتوفر قريبًا.", "QRIS 和 Binance/USDT 支付即将开放。"],
  aff_sub: ["Ajak teman berkarya dan dapatkan komisi dari top up pertama mereka.", "Invite friends to create and earn a commission on their first top up.", "Ajak rakan berkarya dan dapatkan komisen daripada tambah nilai pertama mereka.", "ادعُ أصدقاءك للإبداع واحصل على عمولة من أول عملية شحن يقومون بها.", "邀请好友一起创作，他们首次充值时你可获得佣金。"],
  aff_link: ["Link affiliate-mu", "Your affiliate link", "Pautan afiliasi anda", "رابط الإحالة الخاص بك", "你的推广链接"],
  login_first: ["Masuk dulu untuk mendapatkan link affiliate.", "Log in first to get your affiliate link.", "Log masuk dahulu untuk mendapatkan pautan afiliasi.", "سجّل الدخول أولًا للحصول على رابط الإحالة.", "请先登录以获取推广链接。"],
  aff_invited: ["Teman diajak", "Friends invited", "Rakan dijemput", "الأصدقاء المدعوون", "已邀请好友"],
  aff_bonus: ["Kredit bonus", "Bonus credits", "Kredit bonus", "رصيد إضافي", "赠送点数"],
  aff_commission: ["Komisi", "Commission", "Komisen", "العمولة", "佣金"],
  how: ["Cara kerja", "How it works", "Cara ia berfungsi", "كيف يعمل", "如何运作"],
  aff_s1: ["Bagikan link affiliate-mu", "Share your affiliate link", "Kongsi pautan afiliasi anda", "شارك رابط الإحالة الخاص بك", "分享你的推广链接"],
  aff_s2: ["Teman daftar dengan Google", "Friends sign up with Google", "Rakan mendaftar dengan Google", "يسجّل أصدقاؤك باستخدام Google", "好友使用 Google 注册"],
  aff_s3: ["Kamu dapat komisi dari top up pertama tiap teman", "You earn a commission on each friend's first top up", "Anda dapat komisen daripada tambah nilai pertama setiap rakan", "تحصل على عمولة من أول شحن لكل صديق", "每位好友首次充值时，你获得佣金"],
  settings_title: ["Pengaturan akun", "Account settings", "Tetapan akaun", "إعدادات الحساب", "账号设置"],
  settings_text: ["Login Google (khusus Gmail) dan pengaturan akun akan aktif setelah akun dipasang.", "Google sign-in (Gmail only) and account settings will be available once accounts are set up.", "Log masuk Google (Gmail sahaja) dan tetapan akaun akan aktif selepas akaun dipasang.", "تسجيل الدخول عبر Google (Gmail فقط) وإعدادات الحساب ستتوفر بعد تفعيل الحسابات.", "Google 登录（仅限 Gmail）和账号设置将在账号功能上线后开放。"],
  settings_guest: ["Belum masuk", "Not logged in", "Belum log masuk", "لم تسجّل الدخول", "未登录"],
  settings_guest_text: ["Masuk untuk melihat akun dan kreditmu.", "Log in to see your account and credits.", "Log masuk untuk melihat akaun dan kredit anda.", "سجّل الدخول لعرض حسابك ورصيدك.", "登录后查看你的账号和点数。"],
  settings_menu: ["Menu akun", "Account menu", "Menu akaun", "قائمة الحساب", "账号菜单"],
  settings_credits_text: ["Top up kredit", "Top up credits", "Tambah nilai kredit", "شحن الرصيد", "充值点数"],
  settings_aff_text: ["Komisi dari top up pertama teman yang kamu undang", "Commission on the first top up of friends you invite", "Komisen daripada tambah nilai pertama rakan yang anda jemput", "عمولة من أول شحن للأصدقاء الذين تدعوهم", "你邀请的好友首次充值的佣金"],
  logout: ["Log out", "Log out", "Log keluar", "تسجيل الخروج", "退出登录"],
  admin_panel: ["Panel admin", "Admin panel", "Panel admin", "لوحة المشرف", "管理面板"],
  admin_panel_text: ["Atur maintenance model dan alat", "Manage model and tool maintenance", "Urus penyelenggaraan model dan alat", "إدارة صيانة النماذج والأدوات", "管理模型和工具的维护状态"],
  admin_only_title: ["Khusus admin", "Admins only", "Admin sahaja", "للمشرف فقط", "仅限管理员"],
  admin_only_text: ["Halaman ini hanya bisa dibuka oleh akun admin.", "Only the admin account can open this page.", "Halaman ini hanya boleh dibuka oleh akaun admin.", "لا يمكن فتح هذه الصفحة إلا بحساب المشرف.", "只有管理员账号可以打开此页面。"],
  owner_controls: ["Kendali maintenance fitur model video", "Video model feature maintenance controls", "Kawalan penyelenggaraan ciri model video", "التحكم في صيانة ميزات نماذج الفيديو", "视频模型功能维护控制"],
  tool_maintenance_controls: ["Kendali maintenance tool", "Tool maintenance controls", "Kawalan penyelenggaraan alat", "التحكم في صيانة الأدوات", "工具维护控制"],
  owner_controls_sub: ["Matikan model untuk maintenance atau batasi resolusi dan durasi yang bisa dipilih pengguna.", "Disable models for maintenance or limit the resolutions and durations users can select.", "Matikan model untuk penyelenggaraan atau hadkan resolusi dan tempoh yang boleh dipilih pengguna.", "عطّل النماذج للصيانة أو حدّد الدقات والمدد التي يمكن للمستخدمين اختيارها.", "可停用模型进行维护，或限制用户可选的分辨率和时长。"],
  control_on: ["Aktif", "Active", "Aktif", "نشط", "已启用"],
  maintenance: ["Maintenance", "Maintenance", "Penyelenggaraan", "تحت الصيانة", "维护中"],
  toggle_model: ["Aktifkan atau matikan {name}", "Enable or disable {name}", "Aktifkan atau matikan {name}", "تفعيل أو تعطيل {name}", "启用或停用 {name}"],
  option_off: ["Pilihan ini dimatikan", "This option is disabled", "Pilihan ini dimatikan", "هذا الخيار معطّل", "此选项已停用"],
  nf_title: ["Halaman tidak ditemukan", "Page not found", "Halaman tidak dijumpai", "الصفحة غير موجودة", "页面不存在"],
  nf_text: ["Halaman yang kamu cari tidak ada atau sudah dipindahkan.", "The page you're looking for doesn't exist or has been moved.", "Halaman yang anda cari tiada atau telah dipindahkan.", "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.", "你访问的页面不存在或已被移动。"],
  go_home: ["Ke beranda", "Go home", "Ke laman utama", "العودة إلى الرئيسية", "返回首页"],
  err_title: ["Halaman gagal dimuat", "This page didn't load", "Halaman gagal dimuatkan", "تعذّر تحميل الصفحة", "页面加载失败"],
  err_text: ["Terjadi kesalahan. Coba muat ulang atau kembali ke beranda.", "Something went wrong on our end. You can try refreshing or head back home.", "Sesuatu tidak kena. Cuba muat semula atau kembali ke laman utama.", "حدث خطأ ما. حاول إعادة التحميل أو عُد إلى الرئيسية.", "出了点问题。请刷新重试，或返回首页。"],
  retry: ["Coba lagi", "Try again", "Cuba lagi", "حاول مجددًا", "重试"],
  nav_genjutsu: ["Genjutsu", "Genjutsu", "Genjutsu", "Genjutsu", "Genjutsu"],
  genjutsu_sub: ["Ganti karakter di dalam video referensimu dengan karakter pilihanmu.", "Swap the character in your reference video for one of your own.", "Tukar watak dalam video rujukan anda dengan watak pilihan anda.", "استبدل الشخصية في الفيديو المرجعي بشخصية من اختيارك.", "把参考视频中的角色换成你选择的角色。"],
  tool_genjutsu_text: ["Ganti karakter di video referensi", "Swap the character in a reference video", "Tukar watak dalam video rujukan", "استبدل الشخصية في فيديو مرجعي", "替换参考视频中的角色"],
  gj_video: ["Video referensi", "Reference video", "Video rujukan", "الفيديو المرجعي", "参考视频"],
  import_link_label: ["Tautan YouTube atau TikTok", "YouTube or TikTok link", "Pautan YouTube atau TikTok", "رابط YouTube أو TikTok", "YouTube 或 TikTok 链接"],
  import_link_ph: ["Tempel tautan video di sini…", "Paste a video link here…", "Tampal pautan video di sini…", "الصق رابط الفيديو هنا…", "在此粘贴视频链接…"],
  import_video: ["Impor video", "Import video", "Import video", "استيراد الفيديو", "导入视频"],
  import_loading: ["Mengimpor video…", "Importing video…", "Mengimport video…", "جارٍ استيراد الفيديو…", "正在导入视频…"],
  import_link_hint: ["Maksimal {n} detik. Gunakan video yang kamu berhak pakai. Unggah file tetap tersedia.", "Up to {n} seconds. Only use videos you have rights to use. File upload remains available.", "Maksimum {n} saat. Gunakan video yang anda berhak guna. Muat naik fail tetap tersedia.", "بحد أقصى {n} ثانية. استخدم فيديو تملك حق استخدامه. رفع الملفات متاح أيضًا.", "最长 {n} 秒。仅使用你有权使用的视频。仍可上传文件。"],
  import_invalid: ["Tempel tautan video YouTube atau TikTok yang valid (https).", "Paste a valid YouTube or TikTok video link (https).", "Tampal pautan video YouTube atau TikTok yang sah (https).", "الصق رابط فيديو YouTube أو TikTok صالحًا (https).", "请粘贴有效的 YouTube 或 TikTok 视频链接（https）。"],
  import_unconnected: ["Pengunduh VPS belum terhubung. Impor tautan belum tersedia; gunakan unggah file dulu.", "The VPS downloader is not connected. Link import is not available yet; upload a file instead.", "Pemuat turun VPS belum disambungkan. Import pautan belum tersedia; muat naik fail dahulu.", "أداة تنزيل VPS غير متصلة بعد. استيراد الروابط غير متاح؛ ارفع ملفًا الآن.", "VPS 下载服务尚未连接。暂无法导入链接，请先上传文件。"],
  import_failed: ["Video gagal diimpor. Pastikan video dapat diakses, maksimal 50 MB, lalu coba lagi atau unggah file.", "Video import failed. Check that the video is accessible and up to 50 MB, then retry or upload a file.", "Video gagal diimport. Pastikan video boleh diakses dan maksimum 50 MB, kemudian cuba lagi atau muat naik fail.", "تعذر استيراد الفيديو. تأكد من إتاحته وأن حجمه لا يتجاوز 50 ميغابايت ثم أعد المحاولة أو ارفع ملفًا.", "视频导入失败。请确认视频可访问且不超过 50 MB，然后重试或上传文件。"],
  import_too_long: ["Video lebih dari {n} detik tidak bisa digunakan. Pilih video yang lebih pendek.", "Videos longer than {n} seconds cannot be used. Choose a shorter video.", "Video melebihi {n} saat tidak boleh digunakan. Pilih video lebih pendek.", "لا يمكن استخدام فيديو يتجاوز {n} ثانية. اختر فيديو أقصر.", "不能使用超过 {n} 秒的视频，请选择更短的视频。"],
  gj_video_hint: ["1 video, maksimal {n} detik", "1 video, up to {n} seconds", "1 video, maksimum {n} saat", "فيديو واحد، بحد أقصى {n} ثانية", "1 个视频，最长 {n} 秒"],
  gj_images: ["Gambar karakter", "Character images", "Imej watak", "صور الشخصية", "角色图片"],
  gj_images_hint: ["Maksimal {n} gambar", "Up to {n} images", "Maksimum {n} imej", "بحد أقصى {n} صور", "最多 {n} 张图片"],
  ref_video_size: ["Video referensi maksimal {n} MB per file", "Reference video: maximum {n} MB per file", "Video rujukan maksimum {n} MB setiap fail", "الفيديو المرجعي: بحد أقصى {n} ميغابايت لكل ملف", "参考视频每个文件最大 {n} MB"],
  ref_audio_size: ["Audio referensi maksimal {n} MB per file", "Reference audio: maximum {n} MB per file", "Audio rujukan maksimum {n} MB setiap fail", "الصوت المرجعي: بحد أقصى {n} ميغابايت لكل ملف", "参考音频每个文件最大 {n} MB"],
  ref_unreadable: ["Durasi video/audio referensi tidak bisa dibaca. Ganti atau hapus file tersebut.", "Reference video/audio duration cannot be read. Replace or remove the file.", "Durasi video/audio rujukan tidak dapat dibaca. Ganti atau padam fail itu.", "تعذرت قراءة مدة الفيديو/الصوت المرجعي. استبدل الملف أو احذفه.", "无法读取参考视频/音频时长，请替换或删除文件。"],
  ref_max_images: ["Maksimal {n} gambar referensi", "No more than {n} reference images", "Maksimum {n} gambar rujukan", "الحد الأقصى {n} صور مرجعية", "最多 {n} 张参考图片"],
  ref_min_images: ["Wajib {n} gambar sebagai awal video", "{n} image(s) required as the starting frame", "Wajib {n} imej sebagai bingkai awal", "مطلوب {n} صورة كإطار أول", "需要 {n} 张图片作为首帧"],
  ref_max_videos: ["Maksimal {n} video referensi", "No more than {n} reference video", "Maksimum {n} video rujukan", "الحد الأقصى {n} فيديو مرجعي", "最多 {n} 个参考视频"],
  ref_max_audios: ["Maksimal {n} audio referensi", "No more than {n} reference audio", "Maksimum {n} audio rujukan", "الحد الأقصى {n} ملف صوتي مرجعي", "最多 {n} 个参考音频"],
  ref_video_total: ["Total durasi video referensi maksimal {n} detik", "Reference videos can total {n} seconds at most", "Jumlah durasi video rujukan maksimum {n} saat", "يجب ألا تتجاوز مدة الفيديوهات المرجعية {n} ثانية", "参考视频总时长最多 {n} 秒"],
  ref_audio_total: ["Total durasi audio referensi maksimal {n} detik", "Reference audio can total {n} seconds at most", "Jumlah durasi audio rujukan maksimum {n} saat", "يجب ألا تتجاوز مدة الصوت المرجعي {n} ثانية", "参考音频总时长最多 {n} 秒"],
  ref_video_format: ["Video referensi harus MP4 atau MOV", "Reference video must be MP4 or MOV", "Video rujukan mesti MP4 atau MOV", "يجب أن يكون الفيديو المرجعي MP4 أو MOV", "参考视频须为 MP4 或 MOV"],
  ref_audio_format: ["Audio referensi harus MP3 atau WAV", "Reference audio must be MP3 or WAV", "Audio rujukan mesti MP3 atau WAV", "يجب أن يكون الصوت المرجعي MP3 أو WAV", "参考音频须为 MP3 或 WAV"],
  ref_media_duration_cap: ["Dengan video/audio referensi, durasi maksimal {n} detik", "With video/audio references, duration is {n} seconds at most", "Dengan video/audio rujukan, durasi maksimum {n} saat", "مع فيديو/صوت مرجعي، الحد الأقصى للمدة {n} ثانية", "使用参考视频/音频时，时长最多 {n} 秒"],
  ref_over_duration: ["Durasi video/audio referensi melebihi durasi {n} detik yang dipilih", "Reference video/audio is longer than the chosen {n} seconds", "Durasi video/audio rujukan melebihi {n} saat yang dipilih", "مدة الفيديو/الصوت المرجعي أطول من {n} ثانية المختارة", "参考视频/音频时长超过所选的 {n} 秒"],
  too_big_mb: ["{name}: ukuran melebihi {n} MB", "{name}: larger than {n} MB", "{name}: saiz melebihi {n} MB", "{name}: الحجم يتجاوز {n} ميغابايت", "{name}：文件超过 {n} MB"],
  max_refs: ["Maksimal {n} file di bagian ini", "No more than {n} files here", "Maksimum {n} fail di bahagian ini", "الحد الأقصى هنا {n} ملفات", "此处最多 {n} 个文件"],
  gj_video_long: ["{name}: durasi melebihi {n} detik", "{name}: longer than {n} seconds", "{name}: tempoh melebihi {n} saat", "{name}: المدة تتجاوز {n} ثانية", "{name}：时长超过 {n} 秒"],
  gj_video_unreadable: ["{name}: video tidak bisa dibaca", "{name}: this video can't be read", "{name}: video tidak dapat dibaca", "{name}: تعذّرت قراءة الفيديو", "{name}：无法读取该视频"],
  gj_follows: ["Mengikuti video referensi", "Follows the reference video", "Mengikut video rujukan", "تتبع الفيديو المرجعي", "跟随参考视频"],
  nav_motion: ["Motion Control", "Motion Control", "Motion Control", "Motion Control", "Motion Control"],
  motion_sub: ["Hidupkan foto referensimu: karakter di dalam foto akan mengikuti gerakan karakter di video referensi.", "Bring your reference photo to life: the character in the photo follows the movement of the character in your reference video.", "Hidupkan foto rujukan anda: watak dalam foto akan mengikut pergerakan watak dalam video rujukan.", "امنح صورتك المرجعية الحياة: تتبع الشخصية في الصورة حركة الشخصية في الفيديو المرجعي.", "让参考照片动起来：照片中的角色将跟随参考视频中角色的动作。"],
  tool_motion_text: ["Foto mengikuti gerakan video referensi", "Make a photo follow a reference video's motion", "Foto mengikut pergerakan video rujukan", "اجعل الصورة تتبع حركة فيديو مرجعي", "让照片跟随参考视频的动作"],
  mc_image: ["Foto referensi", "Reference photo", "Foto rujukan", "الصورة المرجعية", "参考照片"],
  mc_image_hint: ["1 gambar", "1 image", "1 imej", "صورة واحدة", "1 张图片"],
  model: ["Model", "Model", "Model", "النموذج", "模型"],
  mc_flat: ["Harga tetap per video", "Flat price per video", "Harga tetap setiap video", "سعر ثابت لكل فيديو", "每个视频固定价格"],
} as const satisfies Record<string, Entry>;

export type Key = keyof typeof DICT;
export type Vars = Record<string, string | number>;

const INDEX: Record<Lang, 0 | 1 | 2 | 3 | 4> = { id: 0, en: 1, ms: 2, ar: 3, zh: 4 };

export function translate(lang: Lang, key: Key, vars?: Vars): string {
  const text: string = DICT[key][INDEX[lang]];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

// The chosen language lives outside React so every screen, error pages included, reads the same value.
const STORAGE_KEY = "aiverseart-lang";
const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);
let current: Lang = "id";
let restored = false;
const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
function getSnapshot(): Lang {
  if (!restored) {
    restored = true;
    try { const saved = localStorage.getItem(STORAGE_KEY); if (isLang(saved)) current = saved; } catch { /* storage blocked */ }
  }
  return current;
}
const getServerSnapshot = (): Lang => "id";

export function setLang(lang: Lang) {
  current = lang;
  restored = true;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage blocked */ }
  listeners.forEach((fn) => fn());
}

export function useI18n() {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const meta = LANG_META[lang];
  return {
    lang,
    setLang,
    dir: meta.dir,
    locale: meta.locale,
    t: (key: Key, vars?: Vars) => translate(lang, key, vars),
    n: (value: number) => value.toLocaleString(meta.locale),
  };
}

export function LangProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  useEffect(() => {
    document.documentElement.lang = LANG_META[lang].htmlLang;
    document.documentElement.dir = LANG_META[lang].dir;
  }, [lang]);
  return <>{children}</>;
}
