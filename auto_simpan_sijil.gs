// ============================================================
// AUTO SIMPAN SIJIL — Gmail → Google Drive
// ============================================================
// Scan Gmail cari email yang ada attachment sijil/e-Sijil/certificate,
// download PDF, simpan terus ke folder Google Drive.
// Setiap email yang dah diproses akan diberi label "Sijil-Diproses"
// supaya tak download berulang kali.
//
// CARA SETUP (buat kat SETIAP akaun Gmail berasingan — peribadi & MOH):
// 1. Buka script.google.com (log masuk akaun Gmail berkenaan)
// 2. New project → padam kod default → paste kod ni
// 3. Save (namakan project "Auto Simpan Sijil")
// 4. Tukar FOLDER_NAME di bawah kalau nak nama folder lain
// 5. Jalankan function scanForCertificates() SEKALI (Run) —
//    akan minta authorize (Gmail + Drive), terima sahaja
// 6. Untuk auto-jalan setiap hari, jalankan SEKALI: createDailyTrigger()
// ============================================================

const FOLDER_NAME = 'Sijil Auto-Simpan';
const LABEL_NAME = 'Sijil-Diproses';

// Kata kunci untuk kesan email sijil — cari dalam subjek ATAU badan email
const KEYWORDS = ['sijil', 'e-sijil', 'e-cert', 'certificate', 'certificate of attendance',
                   'certificate of participation', 'sijil penyertaan', 'CNE', 'webinar'];

// ============================================================
// FUNGSI UTAMA — jalankan manual atau via trigger harian
// ============================================================
function scanForCertificates() {
  const folder = getOrCreateFolder(FOLDER_NAME);
  const label = getOrCreateLabel(LABEL_NAME);

  // Bina query carian: (kata kunci) has:attachment, EXCLUDE yang dah ada label
  const keywordQuery = KEYWORDS.map(k => `"${k}"`).join(' OR ');
  const query = `(${keywordQuery}) has:attachment filename:pdf -label:${LABEL_NAME}`;

  const threads = GmailApp.search(query, 0, 50); // 50 thread terbaru setiap run
  let savedCount = 0;

  threads.forEach(thread => {
    const messages = thread.getMessages();
    let threadHasAttachment = false;

    messages.forEach(msg => {
      const attachments = msg.getAttachments();
      attachments.forEach(att => {
        // Hanya proses PDF, elak gambar logo/signature kecil (<10KB biasanya bukan sijil)
        if (att.getContentType() === 'application/pdf' && att.getSize() > 10000) {
          const dateStr = Utilities.formatDate(msg.getDate(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
          const subject = sanitizeFilename(msg.getSubject());
          const originalName = att.getName();
          const fileName = `${dateStr} - ${subject} - ${originalName}`;

          // Elak duplicate — check kalau fail dgn nama sama dah wujud dalam folder
          if (!fileExistsInFolder(folder, fileName)) {
            folder.createFile(att.copyBlob()).setName(fileName);
            savedCount++;
            threadHasAttachment = true;
          }
        }
      });
    });

    // Label thread supaya tak diproses semula
    thread.addLabel(label);
  });

  Logger.log(`✅ Selesai. ${savedCount} sijil baru disimpan ke folder "${FOLDER_NAME}".`);
}

// ============================================================
// HELPER: dapatkan/buat folder Drive
// ============================================================
function getOrCreateFolder(name) {
  const folders = DriveApp.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(name);
}

// ============================================================
// HELPER: dapatkan/buat Gmail label
// ============================================================
function getOrCreateLabel(name) {
  let label = GmailApp.getUserLabelByName(name);
  if (!label) label = GmailApp.createLabel(name);
  return label;
}

// ============================================================
// HELPER: bersihkan nama fail dari aksara tak sah
// ============================================================
function sanitizeFilename(str) {
  return str.replace(/[\\/:*?"<>|]/g, '-').substring(0, 80).trim();
}

// ============================================================
// HELPER: check kalau fail dgn nama sama dah wujud (elak duplicate)
// ============================================================
function fileExistsInFolder(folder, fileName) {
  const files = folder.getFilesByName(fileName);
  return files.hasNext();
}

// ============================================================
// TRIGGER HARIAN — jalankan SEKALI untuk auto-scan setiap hari
// ============================================================
function createDailyTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'scanForCertificates') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('scanForCertificates')
    .timeBased()
    .everyDays(1)
    .atHour(21) // jalan setiap malam 9pm — boleh tukar
    .create();
  Logger.log('✅ Trigger harian dipasang! Auto-scan sijil setiap malam 9pm.');
}
