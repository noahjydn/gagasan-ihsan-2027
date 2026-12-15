export const site = {
  name: 'Hazrul Haziq',
  project: 'Gagasan IHSAN 2027',
  owner: 'noahjydn',
  repository: 'gagasan-ihsan-2027',
  customOrigin: '',
  year: 2027,
  publication: 'proposal',
  candidateNumber: '',
  electionSession: '',
  faculty: { ms: '', en: '' },
  programme: { ms: 'Mahasiswa bidang Syariah di Universiti Selangor', en: 'Shariah student at Universiti Selangor' },
  optionalBio: { ms: '', en: '' },
  contact: [],
  version: '1.0.0',
  updated: '2026-12-16',
};

export const photos = {
  hero: { stem: 'candidate/hero', width: 960, height: 1200, alt: { ms: '', en: '' } },
  about: { stem: 'candidate/about', width: 960, height: 1200, alt: { ms: '', en: '' } },
  mosque: { stem: 'campus/masjid', width: 1280, height: 720, alt: { ms: '', en: '' } },
  campus: { stem: 'campus/campus', width: 1280, height: 720, alt: { ms: '', en: '' } },
  logo: { stem: 'branding/ihsan-logo', width: 128, height: 128, alt: { ms: '', en: '' } },
  social: { stem: 'branding/social-cover', width: 1200, height: 630, alt: { ms: '', en: '' } },
  activities: [],
};

export const statuses = {
  proposed: ['Cadangan', 'Proposed'],
  review: ['Dalam semakan', 'Under review'],
  approval: ['Menunggu kelulusan', 'Awaiting approval'],
  funding: ['Menunggu dana', 'Awaiting funding'],
  pilot: ['Rintis diluluskan', 'Pilot approved'],
  active: ['Dalam pelaksanaan', 'In progress'],
  verified: ['Selesai dan disahkan', 'Completed and verified'],
  deferred: ['Ditangguhkan', 'Deferred'],
};
export const initiativeStatus = {};
export const pillarSlugs = ['institusi-masjid', 'kesejahteraan-mahasiswa', 'tadbir-urus'];
export const pillars = [
  ['Pengimarahan dan Pemerkasaan Institusi Masjid', 'Mosque Life and Facilities', 'Kemudahan yang terjaga, akses yang lebih baik dan sarapan rintis.', 'Well-maintained facilities, better access and a breakfast pilot.'],
  ['Kesejahteraan dan Keterjaminan Keperluan Mahasiswa', 'Student Welfare and Access to Essentials', 'Keperluan asas, rujukan kecemasan, perkongsian aset dan peluang kerja.', 'Essentials, emergency referrals, shared resources and work opportunities.'],
  ['Tadbir Urus, Inovasi dan Kelestarian Kebajikan', 'Governance, Innovation and Sustainable Welfare', 'Penyelamatan makanan, dana berkala, kajian dan susulan isu mahasiswa.', 'Food recovery, recurring support, research and follow-up on student concerns.'],
];

export const phases = [
  ['Asas & kelulusan', 'Set-up and approval'],
  ['Pelaksanaan rintis', 'Pilot implementation'],
  ['Penilaian & peluasan', 'Evaluation and expansion'],
  ['Penambahbaikan & serahan', 'Improvement and handover'],
];

// phase, initiative numbers, paired monthly action / owners / dependency / output
export const months = [
  [1, [1,2,11,12], ['Inventori bantuan, lawatan masjid, peta saluran aduan dan baseline IKMU.', 'MPP, Pusat Islam, HEP dan fasiliti.', 'Kelulusan instrumen dan pegawai bertanggungjawab (G1).', 'Senarai keutamaan, daftar isu dan laporan asas jika diluluskan.'], ['Inventory support, inspect mosque facilities, map complaint channels and establish an IKMU baseline.', 'Council, Islamic Centre, Student Affairs and facilities.', 'Approve the instrument and assign responsible officers (G1).', 'Priority list, issue register and a baseline report if approved.']],
  [1, [3,4,5,7,10], ['Semak SOP, stor, menu dan sebut harga. Pilih lokasi stok dan petakan rujukan.', 'Pusat Islam, HEP, kewangan dan vendor.', 'Dana, SOP dan vendor disahkan. Selaraskan jadual Ramadan (G2).', 'Keputusan kelulusan dan rancangan pembelian.'], ['Review procedures, storage, menus and quotations. Select stock locations and map referrals.', 'Islamic Centre, Student Affairs, finance and suppliers.', 'Confirm funds, procedures and suppliers. Adjust around Ramadan (G2).', 'Written approval decisions and a purchasing plan.']],
  [2, [3,4,5,6,7], ['Mulakan rintis yang lulus dan daftar aset pinjaman.', 'HEP, Pusat Islam, penjaga stok dan perpustakaan.', 'Keselamatan, baki tunai dan kelulusan sebelum tempahan (G1–G2).', 'Log rintis dan laporan suku pertama jika aktif.'], ['Start approved pilots and inventory loan assets.', 'Student Affairs, Islamic Centre, stock leads and library.', 'Confirm safety, cash and approvals before ordering (G1–G2).', 'Pilot logs and first-quarter report if active.']],
  [2, [6,8], ['Kendalikan pinjaman pertama. Bandingkan penggunaan dan aduan. Rangka usul kerja kampus.', 'Perpustakaan, HEP dan HR.', 'Kaunter dan aset diluluskan; rujuk peraturan kerja.', 'Rekod pinjaman dan status usul.'], ['Make initial loans, review use and complaints, and draft the campus work proposal.', 'Library, Student Affairs and HR.', 'Approve the desk and stock, and check employment rules.', 'Loan records and proposal status.']],
  [2, [1,9,10], ['Rintis lebihan berbungkus dengan 1–2 rakan, buat audit susulan dan runding tajaan berkala.', 'Pegawai makanan, Pusat Islam, HEP dan unit jaringan.', 'Kebenaran dan SOP makanan terpakai (G2).', 'Log makanan, rekod audit dan keputusan tajaan.'], ['Pilot packaged surplus with one or two partners, follow up on facilities and discuss recurring sponsorship.', 'Food safety officers, Islamic Centre, Student Affairs and partnerships.', 'Require permission and an approved food safety procedure (G2).', 'Food logs, audit records and sponsorship decisions.']],
  [3, [3,4,6,10,11], ['Ulang IKMU, semak kos dan akses luar kolej serta Shah Alam.', 'HEP, penyelidik, kewangan dan wakil kampus.', 'Gunakan data sebanding dan nilai lapan minggu rintis (G3).', 'Laporan suku kedua dan keputusan kekal, ubah, henti atau perluas.'], ['Repeat IKMU and review costs and access for off-campus students and Shah Alam.', 'Student Affairs, researchers, finance and campus representatives.', 'Use comparable data and assess at least eight pilot weeks (G3).', 'Second-quarter report and a decision to continue, change, stop or expand.']],
  [3, [3,7,8], ['Pertimbang dua sesi sarapan seminggu, lokasi sanitari tambahan dan rintis kerja.', 'Pusat Islam, HEP, HR dan penyelia.', 'Sahkan dana lapan minggu, keselamatan, kapasiti dan kelulusan kerja (G3).', 'Keputusan skala yang disokong bukti.'], ['Consider two breakfasts per week, additional sanitary stock sites and a work pilot.', 'Islamic Centre, Student Affairs, HR and supervisors.', 'Confirm eight weeks of funds, safety, capacity and employment approval (G3).', 'A scale decision backed by evidence.']],
  [3, [4,6,9,10], ['Semak stok, aset, penaja dan keselamatan. Tinjau kemungkinan peluasan Shah Alam.', 'Wakil kedua-dua kampus, HEP dan kewangan.', 'Pegawai dan kelulusan kampus penerima mesti tersedia (G3).', 'Semakan risiko dan keputusan lokasi.'], ['Review stock, assets, sponsors and safety, including potential expansion to Shah Alam.', 'Both campuses, Student Affairs and finance.', 'Assign a responsible officer and secure local approval (G3).', 'Updated risks and a site decision.']],
  [3, [1,2,10,12], ['Audit fasiliti, bincang isu berulang dan semak pembaharuan tajaan.', 'Fasiliti, MPP, HEP dan unit jaringan.', 'Semak tiket dan bukti sebelum melaporkan hasil.', 'Laporan suku ketiga dan daftar tindakan.'], ['Inspect facilities, discuss recurring issues and review sponsor renewals.', 'Facilities, council, Student Affairs and partnerships.', 'Check tickets and evidence before reporting an outcome.', 'Third-quarter report and action log.']],
  [4, [1,9,11], ['Semak liputan dan kos seunit, baiki SOP dan ulang IKMU jika perlu.', 'HEP, pegawai data, fasiliti dan kewangan.', 'Keputusan disokong data dan skop kuasa jabatan.', 'Pelan pembaikan dan usul isu struktur.'], ['Review reach and unit cost, improve procedures and repeat IKMU if needed.', 'Student Affairs, data officers, facilities and finance.', 'Ground changes in data and departmental authority.', 'Improvement plan and structural proposals.']],
  [4, [6,10,12], ['Susun inventori, baki, SOP, kelulusan, rakan dan isu terbuka. Latih pengganti.', 'Pemilik program, bendahari dan pelapis yang diluluskan.', 'Sahkan akses dan pemilikan institusi (G4).', 'Pakej serah tugas dan latihan.'], ['Prepare inventory, balances, procedures, approvals, partners and open issues. Train successors.', 'Programme owners, finance and approved successors.', 'Confirm institutional access and ownership (G4).', 'Handover pack and training.']],
  [4, [1,10,11,12], ['Rekonsiliasi dana, sahkan laporan akhir dan serahkan akses rasmi.', 'Kewangan, HEP, Pusat Islam dan pengganti.', 'Pemilik rasmi mengesahkan rekod, baki dan isu terbuka (G4).', 'Laporan akhir serta keputusan kesinambungan.'], ['Reconcile accounts, verify the final report and transfer official access.', 'Finance, Student Affairs, Islamic Centre and successors.', 'Institutional owners verify records, balances and open issues (G4).', 'Final report and continuity decision.']],
];

export const costRows = [
  [3, 'recurring', [0,0,480,480,480,480,960,960,960,960,960,960]],
  [4, 'recurring', [0,200,200,200,200,200,200,200,200,200,200,200]],
  [5, 'recurring', [0,0,150,150,150,150,150,150,150,150,150,150]],
  [6, 'once', [0,0,50,0,0,0,0,0,0,0,0,0]],
  [7, 'mixed', [0,0,150,100,100,100,100,100,100,100,100,100]],
  [9, 'recurring', [0,0,0,0,80,80,80,80,80,80,80,80]],
];
export const reservePercent = 10;
export const sponsorTarget = 2000;
export const nonBreakfastMonthly = 530;
export const calculatorDefaults = { quantity: 30, price: 4, sessions: 4, months: 12, reserve: 10 };
