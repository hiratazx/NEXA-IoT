import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const dbPath = process.env.DATABASE_PATH || path.join(root, "data", "nexa.db");
mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec(readFileSync(path.join(root, "db", "schema.sql"), "utf8"));

const newsCount = db.prepare("SELECT COUNT(*) AS total FROM news").get().total;
const productCount = db.prepare("SELECT COUNT(*) AS total FROM products").get().total;

const news = [
  {
    title: "Apa itu MQTT dan kapan sebaiknya dipakai",
    slug: "apa-itu-mqtt-dan-kapan-sebaiknya-dipakai",
    category: "Jaringan",
    excerpt:
      "MQTT cocok untuk perangkat yang mengirim data kecil secara berkala. Panduan singkat ini menjelaskan broker, topik, QoS, dan kapan HTTP lebih masuk akal.",
    image: "/img/artikel-circuit.jpg",
    featured: 1,
    views: 128,
    publishedAt: "2026-11-14T09:00:00.000Z",
    content: `MQTT adalah protokol pesan yang memakai pola publish dan subscribe. Perangkat tidak saling menghubungi langsung. Semua pesan lewat broker, lalu broker meneruskannya ke perangkat yang berlangganan topik tertentu.

Pola ini berguna ketika ada banyak node sensor dan satu atau beberapa penerima. Node cukup tahu alamat broker dan nama topik. Penerima tidak perlu tahu alamat IP setiap node.

## Tiga istilah yang perlu dipahami

- Broker: server yang menerima dan meneruskan pesan, misalnya Mosquitto.
- Topik: alamat pesan, misalnya nexa/kebun/node-01/suhu.
- QoS: tingkat jaminan pengiriman, dari 0 sampai 2.

QoS 0 mengirim pesan sekali tanpa konfirmasi. QoS 1 memastikan pesan sampai setidaknya sekali, sehingga bisa terjadi duplikat. QoS 2 memakai pertukaran tambahan agar pesan sampai tepat sekali, dengan biaya lalu lintas lebih besar. Untuk data suhu yang dikirim tiap menit, QoS 0 sering cukup. Untuk perintah membuka katup, pilih QoS 1 dan buat perangkat tahan terhadap perintah ganda.

## Kapan MQTT lebih tepat

MQTT berguna saat koneksi tidak stabil, payload kecil, dan perangkat sering tidur. Protokol ini juga nyaman untuk kendali dua arah: perangkat mengirim status, server mengirim perintah.

HTTP lebih mudah dipakai saat perangkat hanya sesekali mengirim data, saat API sudah ada, atau saat Anda butuh respons langsung dengan format yang kaya. Untuk dashboard internal, kombinasi MQTT untuk data sensor dan HTTP untuk halaman admin adalah pilihan yang wajar.

## Mulai dari topik yang rapi

Tentukan struktur topik sebelum menambah perangkat. Contoh yang mudah dibaca: lokasi/jenis-perangkat/id/sensor. Hindari topik yang berisi spasi atau karakter acak. Tulis daftar topik di README proyek agar orang lain tidak menebak.

Untuk uji coba lokal, jalankan broker Mosquitto di komputer, lalu gunakan klien MQTT untuk melihat pesan. Setelah alur publish dan subscribe berjalan, baru pindahkan broker ke server yang bisa diakses perangkat.`,
  },
  {
    title: "Memilih sensor suhu untuk proyek IoT: DHT22, BME280, atau DS18B20",
    slug: "memilih-sensor-suhu-dht22-bme280-ds18b20",
    category: "Sensor",
    excerpt:
      "Ketiganya mengukur suhu, tetapi cara pakai dan lingkungan kerjanya berbeda. Ini perbandingan singkat untuk ruang, panel, dan cairan.",
    image: "/img/produk/dht22.jpg",
    featured: 1,
    views: 96,
    publishedAt: "2026-11-10T09:00:00.000Z",
    content: `DHT22 adalah pilihan paling sederhana untuk suhu dan kelembapan udara. Sensor ini memakai satu pin data, mudah dijumpai dalam bentuk modul, dan cukup akurat untuk pemantauan ruangan. Kekurangannya, pembacaan tidak boleh terlalu sering. Beri jeda setidaknya dua detik antar pembacaan agar sensor sempat melakukan pengukuran baru.

BME280 juga mengukur suhu dan kelembapan, ditambah tekanan udara. Komunikasinya memakai I2C atau SPI, sehingga satu bus bisa dipakai bersama beberapa sensor lain. BME280 lebih cocok untuk node cuaca dalam ruang atau panel yang rapat. Perhatikan efek panas dari board di dekatnya. Kalau sensor ditempel langsung di atas regulator, hasil suhu bisa lebih tinggi dari udara sekitar.

DS18B20 memakai antarmuka 1-Wire dan tersedia dalam versi probe tahan air. Sensor ini cocok untuk mengukur suhu cairan, tanah, atau permukaan yang sulit dijangkau. Beberapa DS18B20 bisa dipasang pada satu pin dengan alamat berbeda. Untuk jarak kabel yang panjang, gunakan kabel twisted pair dan resistor pull-up yang sesuai.

## Ringkasan pilihan

- DHT22: ruangan kering, pemakaian sederhana, pembacaan berkala.
- BME280: butuh tekanan udara atau beberapa sensor di satu bus I2C.
- DS18B20: cairan, tanah, atau titik ukur yang jauh dari board.

Jangan memilih berdasarkan angka resolusi saja. Perhatikan rentang suhu, cara kalibrasi, dan posisi pemasangan. Sensor yang mahal tetap bisa memberi data menyesatkan jika terkena sinar matahari langsung atau panas dari kotak panel.

Untuk proyek pertama, beli satu sensor dari tiap jenis yang Anda pertimbangkan, lalu bandingkan hasilnya di tempat yang sama selama beberapa jam. Data itu lebih berguna daripada lembar spesifikasi yang dibaca sekilas.`,
  },
  {
    title: "Checklist sebelum membeli board ESP32",
    slug: "checklist-sebelum-membeli-board-esp32",
    category: "Panduan",
    excerpt:
      "Varian ESP32 berbeda pada jumlah pin, antena, dan antarmuka USB. Cek enam hal ini supaya board yang datang tidak menganggur di laci.",
    image: "/img/produk/starter-esp32.jpg",
    featured: 1,
    views: 154,
    publishedAt: "2026-11-06T09:00:00.000Z",
    content: `ESP32 bukan satu produk tunggal. Ada ESP32 klasik, ESP32-S3, ESP32-C3, dan beberapa varian lain. Masing-masing punya jumlah pin, inti prosesor, dan dukungan Bluetooth yang berbeda. Baca nama chip di deskripsi produk, bukan hanya nama seri board.

## Enam hal yang perlu dicek

- Chip dan jumlah inti. Pastikan pustaka yang Anda pakai mendukung varian tersebut.
- Regulator tegangan. Board dengan regulator 3.3 V perlu catu daya yang stabil, terutama saat Wi-Fi aktif.
- Antarmuka USB. Sebagian board memakai USB-C, sebagian micro USB, dan sebagian butuh converter terpisah.
- Jumlah pin GPIO yang benar-benar bebas. Pin untuk flash internal tidak boleh dipakai sembarangan.
- Antena. Board dengan antena eksternal lebih fleksibel untuk kotak logam.
- Tombol boot dan reset. Keduanya memudahkan proses unggah firmware saat ada masalah.

Untuk pemula, board dengan USB serial bawaan dan regulator yang jelas lebih nyaman. Jika proyek memakai banyak sensor, hitung dulu kebutuhan pin dan bus. Dua sensor I2C bisa berbagi pin yang sama selama alamatnya berbeda. Tiga relay membutuhkan tiga pin digital yang tidak dipakai fungsi lain.

Perhatikan juga level logika. ESP32 bekerja pada 3.3 V. Sensor 5 V perlu pembagi tegangan atau level shifter pada jalur sinyal yang masuk ke board. Memberi 5 V langsung ke pin GPIO dapat merusak chip.

Terakhir, beli satu board cadangan untuk proyek yang dipakai demo atau tugas. Board yang sama bisa dipakai untuk menguji firmware, tetapi cadangan menyelamatkan jadwal ketika kabel atau regulator bermasalah.`,
  },
  {
    title: "Membuat alarm kelembapan tanah tanpa cloud",
    slug: "membuat-alarm-kelembapan-tanah-tanpa-cloud",
    category: "Proyek",
    excerpt:
      "Sensor kapasitif, ESP32, dan relay sudah cukup untuk menjaga pot tetap lembap. Logika histeresis membuat pompa tidak menyala mati terus.",
    image: "/img/produk/soil-moisture.jpg",
    featured: 1,
    views: 211,
    publishedAt: "2026-11-02T09:00:00.000Z",
    content: `Alarm atau penyiram otomatis tidak harus terhubung ke internet. Semua logika bisa berjalan di board, selama sensor dan aktuator diberi daya yang layak. Pendekatan ini mengurangi ketergantungan pada koneksi dan membuat respons tetap cepat.

## Bahan dan rangkaian

- Board ESP32 atau mikrokontroler lain.
- Sensor kelembapan tanah kapasitif.
- Modul relay yang sesuai dengan pompa.
- Catu daya terpisah untuk pompa.
- Kabel, sekring, dan kotak panel sederhana.

Hubungkan output sensor ke pin analog. Relay dikendalikan dari pin digital lain. Pompa memakai catu daya sendiri, bukan diambil dari pin board. Jalur listrik pompa dan jalur sinyal sebaiknya dipisahkan agar gangguan tidak masuk ke pembacaan sensor.

## Logika histeresis

Jangan menyalakan pompa hanya karena satu pembacaan di bawah ambang. Gunakan dua ambang: batas kering untuk menyalakan, dan batas basah untuk mematikan. Contoh: pompa menyala saat nilai sensor turun di bawah 35 persen, lalu mati saat nilai naik di atas 55 persen. Jarak antar ambang mencegah relay berkedip saat sensor membaca nilai yang berfluktuasi.

Tambahkan batas waktu maksimum. Jika pompa menyala lebih dari 30 detik tanpa kenaikan kelembapan, matikan dan tampilkan peringatan. Ini melindungi tanaman dan pompa dari kegagalan sensor.

## Uji tanpa tanaman

Sebelum menancapkan sensor ke pot, uji di segelas air dan di udara kering. Catat nilai mentah di kedua kondisi. Nilai itu berbeda untuk setiap sensor, jadi jangan memakai angka orang lain sebagai ambang final.

Setelah alat bekerja, beri label pada kabel dan simpan catatan kalibrasi. Perawatan akan lebih mudah ketika Anda tahu nilai sensor saat baru dipasang dan setelah beberapa minggu pemakaian.`,
  },
  {
    title: "Kenapa pembacaan sensor di lapangan bisa melenceng",
    slug: "kenapa-pembacaan-sensor-di-lapangan-bisa-melenceng",
    category: "Catatan Bengkel",
    excerpt:
      "Sensor yang sama bisa memberi angka berbeda setelah dipasang di kotak panel. Periksa daya, posisi, kabel, dan waktu pemanasan.",
    image: "/img/tentang-breadboard.jpg",
    featured: 0,
    views: 74,
    publishedAt: "2026-10-28T09:00:00.000Z",
    content: `Di meja kerja, sensor membaca angka yang masuk akal. Setelah dipasang di kotak panel, angkanya bergeser. Masalah seperti ini sering muncul bukan karena sensor rusak, tetapi karena kondisi pengukuran berubah.

Pertama, periksa sumber panas. Regulator, adaptor, dan board lain di dalam kotak bisa menaikkan suhu udara beberapa derajat. Letakkan sensor suhu jauh dari komponen yang panas, atau beri ventilasi pada kotak. Jika sensor mengukur suhu udara luar, pastikan kotak tidak terkena sinar matahari langsung.

Kedua, periksa kestabilan daya. Pembacaan analog bisa berubah saat Wi-Fi memancar karena arus naik turun. Tambahkan kapasitor dekat sensor dan gunakan catu daya yang mampu menyediakan arus puncak. Untuk sensor I2C, kabel yang terlalu panjang dapat membuat komunikasi gagal sesekali. Kurangi panjang kabel atau turunkan kecepatan bus.

Ketiga, perhatikan waktu pemanasan. Beberapa sensor butuh waktu untuk mencapai pembacaan stabil setelah diberi daya. Jangan langsung memakai data satu detik pertama untuk kalibrasi.

Keempat, catat kondisi pengukuran. Tanpa catatan, Anda tidak bisa membedakan perubahan lingkungan dari perubahan perilaku sensor. Simpan nilai mentah, waktu, dan lokasi pemasangan. Data mentah berguna ketika Anda ingin mengubah rumus kalibrasi tanpa mengulang pengambilan data.

Jika angka masih melenceng, uji sensor di dekat alat ukur lain yang dipercaya. Lakukan pengukuran pada beberapa titik, bukan hanya satu. Kesimpulan dari satu titik terlalu mudah dipengaruhi angin, panas, atau kesalahan penempatan.`,
  },
  {
    title: "LoRaWAN untuk kebun: kapan masuk akal?",
    slug: "lorawan-untuk-kebun-kapan-masuk-akal",
    category: "Jaringan",
    excerpt:
      "LoRaWAN memberi jangkauan jauh dengan daya kecil, tetapi butuh gateway dan perencanaan. Ini yang perlu dihitung sebelum membeli.",
    image: "/img/produk/lora-gateway.jpg",
    featured: 0,
    views: 88,
    publishedAt: "2026-10-23T09:00:00.000Z",
    content: `LoRaWAN memakai modulasi LoRa untuk mengirim data jarak jauh dengan daya rendah. Di area terbuka, satu gateway bisa melayani node yang tersebar. Namun jangkauan bukan satu-satunya pertimbangan.

## Hitung dulu tiga hal

- Jumlah node dan frekuensi pengiriman.
- Ketersediaan listrik dan akses internet di lokasi gateway.
- Batas duty cycle pada frekuensi yang dipakai.

Frekuensi ISM di Indonesia memiliki aturan pemakaian. Jangan menganggap Anda bisa mengirim sesering mungkin. Untuk data tanah, pengiriman tiap 15 atau 30 menit biasanya cukup. Data yang lebih rapat menambah beban jaringan dan konsumsi daya.

Gateway membutuhkan listrik dan koneksi internet. Jika kebun tidak punya keduanya, LoRaWAN belum tentu lebih murah daripada solusi seluler. Di sisi node, modul LoRa dan antena menambah biaya, tetapi konsumsi daya bisa lebih rendah daripada Wi-Fi untuk jarak jauh.

## Alternatif yang perlu dibandingkan

Wi-Fi cocok untuk area yang terjangkau akses poin dan punya listrik. Seluler cocok jika cakupan operator tersedia dan Anda tidak keberatan dengan biaya data. LoRaWAN masuk akal ketika node banyak, jarak jauh, dan data yang dikirim kecil.

Sebelum membeli gateway, uji satu node di lokasi sebenarnya. Catat kualitas sinyal pada beberapa titik, terutama di balik pohon atau bangunan. Jangkauan di lembar spesifikasi biasanya diukur pada kondisi ideal.`,
  },
  {
    title: "Menghubungkan Raspberry Pi ke sensor I2C",
    slug: "menghubungkan-raspberry-pi-ke-sensor-i2c",
    category: "Panduan",
    excerpt:
      "Empat kabel, satu bus, dan satu alamat. Ini urutan pemeriksaan saat sensor I2C tidak terdeteksi di Raspberry Pi.",
    image: "/img/produk/raspberry-pi-4.jpg",
    featured: 0,
    views: 63,
    publishedAt: "2026-10-18T09:00:00.000Z",
    content: `Bus I2C memakai dua jalur data: SDA dan SCL. Sensor dan Raspberry Pi juga perlu terhubung ke ground dan catu daya yang sesuai. Sebelum menulis kode, pastikan kabel dan alamat sensor sudah benar.

Aktifkan I2C di konfigurasi Raspberry Pi, lalu pasang sensor. Gunakan perintah deteksi I2C untuk melihat alamat yang muncul. Jika tidak ada alamat, periksa urutan kabel, tegangan, dan sambungan ground. Sensor 5 V tidak boleh dihubungkan langsung ke pin I2C Raspberry Pi yang bekerja pada 3.3 V tanpa level shifter.

Beberapa modul memiliki jumper atau pin yang harus disetel. Baca label pada modul. Alamat I2C bisa berubah jika pin alamat dihubungkan ke ground atau daya. Catat alamat yang dipakai agar tidak bentrok dengan sensor lain.

Jika sensor terdeteksi tetapi data tidak masuk akal, periksa kecepatan bus dan panjang kabel. I2C tidak dirancang untuk kabel sangat panjang. Untuk kebutuhan di luar kotak, pertimbangkan sensor dengan antarmuka lain atau tambahkan buffer.

Simpan skrip uji sederhana yang hanya membaca satu register. Skrip kecil lebih mudah dipakai untuk memisahkan masalah kabel dari masalah logika aplikasi.`,
  },
  {
    title: "Dari prototipe ke kotak panel: merapikan kabel",
    slug: "dari-prototipe-ke-kotak-panel-merapikan-kabel",
    category: "Catatan Bengkel",
    excerpt:
      "Kabel yang rapi bukan soal estetika. Strain relief, label, dan jalur daya yang terpisah mengurangi masalah saat alat dipakai harian.",
    image: "/img/hero-bengkel.jpg",
    featured: 0,
    views: 52,
    publishedAt: "2026-10-12T09:00:00.000Z",
    content: `Prototipe di breadboard boleh berantakan selama pengujian. Saat alat dipasang permanen, kekuatan sambungan dan kemudahan perawatan menjadi lebih penting daripada kecepatan merakit.

Mulai dari jalur daya. Beri warna atau label yang konsisten untuk positif, negatif, dan sinyal. Gunakan ferrule pada ujung kabel yang masuk ke terminal sekrup. Kabel yang hanya dipilin mudah lepas saat terminal dikencangkan berulang kali.

Beri strain relief. Kabel yang keluar dari kotak harus ditahan agar tarikan tidak langsung masuk ke solderan board. Tie mount, gland, atau klem sederhana sudah cukup. Jangan menaruh board pada posisi yang membuat kabel menekan komponen.

Pisahkan jalur daya utama dari jalur sinyal sensor. Jika terpaksa berdekatan, silangkan dengan sudut tegak lurus, bukan sejajar dalam jarak dekat. Untuk relay dan pompa, gunakan jalur dan catu daya sendiri.

Buat peta koneksi di dalam tutup kotak. Cantumkan pin, warna kabel, dan fungsi. Saat orang lain membuka panel, mereka tidak perlu menebak. Anda juga akan berterima kasih pada diri sendiri enam bulan kemudian.`,
  },
  {
    title: "RFID untuk absensi lab: hal yang sering terlewat",
    slug: "rfid-untuk-absensi-lab-hal-yang-sering-terlewat",
    category: "Proyek",
    excerpt:
      "Membaca kartu RFID mudah. Yang lebih penting adalah menangani kartu ganda, koneksi putus, dan data absensi yang tidak boleh hilang.",
    image: "/img/produk/rfid-rc522.jpg",
    featured: 0,
    views: 117,
    publishedAt: "2026-10-06T09:00:00.000Z",
    content: `Sistem absensi RFID terdiri dari pembaca kartu, pengontrol, dan penyimpanan data. Bagian pembaca biasanya paling cepat selesai. Bagian yang menentukan keandalan adalah penanganan kejadian dan data.

Tentukan aturan saat kartu dibaca dua kali berturut-turut. Apakah sistem mencatat dua kehadiran, mengabaikan yang kedua, atau memperbarui waktu keluar? Tulis aturannya sebelum membuat tabel. Tanpa aturan, data absensi cepat kotor.

Beri identitas pada setiap pembaca. Jika ada dua pintu, catat pintu mana yang membaca kartu. Simpan waktu dalam zona waktu yang jelas dan gunakan format yang konsisten. Untuk keperluan audit, simpan juga waktu server menerima data.

Siapkan penyimpanan sementara di perangkat. Saat jaringan putus, pembacaan tetap disimpan dan dikirim ulang ketika koneksi kembali. Gunakan ID unik untuk setiap kejadian agar pengiriman ulang tidak membuat data ganda.

Perhatikan privasi. Nomor kartu bukan nama orang. Simpan pemetaan kartu ke pengguna di tempat yang aksesnya dibatasi. Jangan menampilkan data pribadi di layar publik tanpa kebutuhan yang jelas.`,
  },
  {
    title: "Membaca datasheet sensor tanpa bingung",
    slug: "membaca-datasheet-sensor-tanpa-bingung",
    category: "Panduan",
    excerpt:
      "Datasheet tidak perlu dibaca dari halaman pertama sampai terakhir. Mulai dari rentang kerja, tegangan, antarmuka, dan urutan inisialisasi.",
    image: "/img/artikel-cpu.jpg",
    featured: 0,
    views: 59,
    publishedAt: "2026-09-29T09:00:00.000Z",
    content: `Datasheet sering panjang dan penuh istilah. Untuk memilih sensor, Anda tidak perlu membaca semuanya. Mulai dari bagian yang menentukan apakah sensor bisa dipakai di lingkungan Anda.

Cari rentang pengukuran, akurasi, resolusi, dan waktu konversi. Rentang menjawab pertanyaan apakah sensor mampu mengukur kondisi ekstrem. Akurasi menjawab seberapa dekat hasil dengan nilai sebenarnya. Resolusi hanya menunjukkan tingkat detail angka, bukan akurasi.

Periksa tegangan kerja dan level logika. Sensor 5 V yang mengeluarkan sinyal 5 V perlu penyesuaian sebelum masuk ke board 3.3 V. Cek juga arus puncak saat sensor aktif. Beberapa sensor menarik arus lebih besar saat melakukan pengukuran atau memancarkan sinyal.

Baca antarmuka komunikasi dan urutan inisialisasi. I2C membutuhkan alamat dan pull-up. SPI membutuhkan mode dan kecepatan clock. Sensor analog membutuhkan waktu sampling dan impedansi input yang sesuai.

Lihat juga catatan aplikasi dan tata letak. Produsen biasanya memberi contoh posisi sensor, kapasitor, dan jarak ke sumber panas. Contoh tata letak ini sering lebih berguna daripada tabel parameter yang panjang.

Terakhir, simpan catatan versi datasheet. Produsen bisa memperbarui dokumen tanpa mengubah nama produk. Jika perilaku sensor berbeda dari catatan, periksa revisi chip pada label fisik.`,
  },
  {
    title: "Update firmware perangkat lapangan: strategi aman",
    slug: "update-firmware-perangkat-lapangan-strategi-aman",
    category: "Jaringan",
    excerpt:
      "Firmware yang salah bisa membuat perangkat berhenti merespons. Siapkan versi cadangan, jalur pemulihan, dan cara memantau hasil update.",
    image: "/img/artikel-circuit.jpg",
    featured: 0,
    views: 47,
    publishedAt: "2026-09-22T09:00:00.000Z",
    content: `Perangkat yang sudah dipasang di lapangan tidak selalu bisa dijangkau dengan kabel. Update firmware perlu direncanakan agar kesalahan tidak mematikan alat dalam waktu lama.

Simpan dua slot firmware jika memungkinkan. Perangkat menjalankan slot aktif, mengunduh versi baru ke slot cadangan, lalu berpindah setelah verifikasi. Jika versi baru gagal boot, perangkat kembali ke slot lama. Mekanisme ini membutuhkan ruang flash dan bootloader yang mendukung.

Sertakan nomor versi di setiap build. Catat versi yang sedang berjalan di halaman status atau topik MQTT. Tanpa nomor versi, sulit memastikan perangkat mana yang sudah diperbarui.

Uji update pada satu perangkat dahulu. Pantau pesan heartbeat, pembacaan sensor, dan log kesalahan setelah reboot. Jangan memperbarui semua perangkat sekaligus. Jika ada masalah, hentikan rollout dan simpan firmware lama.

Sediakan jalur pemulihan lokal. Tombol reset, port serial, atau akses USB di dalam kotak bisa menyelamatkan perangkat yang gagal terhubung. Dokumentasikan langkah pemulihan dan simpan alat yang dibutuhkan di dekat pemasangan.

Keamanan update juga penting. Gunakan koneksi terenkripsi dan verifikasi tanda tangan firmware jika platform mendukungnya. Jangan mengizinkan firmware dari sumber yang tidak dikenal.`,
  },
  {
    title: "Menyiapkan dashboard monitoring sederhana",
    slug: "menyiapkan-dashboard-monitoring-sederhana",
    category: "Proyek",
    excerpt:
      "Dashboard yang berguna dimulai dari pertanyaan, bukan dari grafik. Tentukan data yang disimpan, interval, dan tindakan saat nilai melewati batas.",
    image: "/img/artikel-cpu.jpg",
    featured: 0,
    views: 81,
    publishedAt: "2026-09-15T09:00:00.000Z",
    content: `Sebelum membuat grafik, tulis pertanyaan yang ingin dijawab. Apakah suhu panel naik setelah pukul siang? Apakah pompa menyala lebih sering minggu ini? Pertanyaan itu menentukan data yang perlu disimpan dan cara menampilkannya.

Simpan nilai mentah beserta waktu dan ID perangkat. Data agregat berguna untuk tampilan cepat, tetapi nilai mentah diperlukan saat menyelidiki kejadian. Gunakan format waktu yang konsisten dan sertakan zona waktu di dokumentasi.

Tentukan interval penyimpanan. Data tiap detik mungkin berlebihan untuk suhu ruangan. Data tiap lima menit sering cukup. Sesuaikan dengan dinamika yang ingin dilihat dan kapasitas penyimpanan.

Buat ambang batas yang bisa diubah tanpa mengubah kode. Tampilkan status jelas: normal, peringatan, atau di luar batas. Jangan hanya mengandalkan warna. Sertakan teks dan waktu pembacaan terakhir.

Siapkan keadaan kosong dan kegagalan. Dashboard harus memberi tahu jika belum ada data, jika perangkat tidak mengirim lebih dari interval tertentu, atau jika koneksi database gagal. Tampilan yang hanya bagus saat semua data masuk belum siap dipakai.

Mulai dari satu halaman yang menjawab satu pertanyaan. Tambah grafik setelah ada kebutuhan nyata, bukan karena dashboard biasanya punya banyak panel.`,
  },
  {
    title: "Rencana pengujian gateway di lantai produksi",
    slug: "rencana-pengujian-gateway-di-lantai-produksi",
    category: "Catatan Bengkel",
    excerpt:
      "Catatan kerja untuk menguji penempatan gateway, kualitas sinyal, dan jalur kabel di area produksi. Belum diterbitkan.",
    image: "/img/produk/lora-gateway.jpg",
    featured: 0,
    views: 0,
    publishedAt: null,
    status: "draft",
    content: `Catatan ini masih berupa kerangka. Tujuannya menguji apakah satu gateway cukup untuk area produksi, atau perlu titik tambahan di dekat mesin.

## Yang akan diuji

- Kekuatan sinyal di lima titik sepanjang lantai.
- Pengaruh mesin dan rak logam terhadap paket yang hilang.
- Kestabilan gateway saat listrik panel dimatikan dan dinyalakan.
- Jalur kabel antena dan akses untuk perawatan.

## Yang perlu disiapkan

Peta lantai, daftar titik uji, satu node portabel, dan catatan waktu pengujian. Hasil pengujian akan dipakai untuk menentukan jumlah gateway dan posisi antena.`,
  },
];

const products = [
  {
    name: "Starter Kit ESP32 NEXA",
    slug: "starter-kit-esp32-nexa",
    category: "Edukasi & Maker",
    summary: "Paket awal untuk belajar Wi-Fi, sensor, dan kontrol relay dengan ESP32-C3.",
    description:
      "Kit ini berisi board ESP32-C3, breadboard, LED, resistor, kabel jumper, dan panduan wiring. Cocok untuk tugas kampus atau proyek pertama di rumah. Board sudah memiliki USB-C dan regulator 3.3 V.",
    price: 385000,
    stock: "Tersedia",
    image: "/img/produk/starter-esp32.jpg",
    featured: 1,
    sort: 1,
    specs: {
      MCU: "ESP32-C3, RISC-V",
      Konektivitas: "Wi-Fi 2.4 GHz, Bluetooth 5",
      "Tegangan kerja": "3.3 V",
      "Isi paket": "Board, breadboard, LED, resistor, kabel jumper, panduan",
    },
  },
  {
    name: "Arduino Uno R3",
    slug: "arduino-uno-r3",
    category: "Edukasi & Maker",
    summary: "Board klasik untuk belajar dasar mikrokontroler dan sensor analog.",
    description:
      "Arduino Uno R3 memakai ATmega328P dengan 14 pin digital dan 6 input analog. Banyak modul dan tutorial memakai board ini, sehingga cocok untuk kelas dan eksperimen awal.",
    price: 245000,
    stock: "Tersedia",
    image: "/img/produk/arduino-uno.jpg",
    featured: 0,
    sort: 2,
    specs: {
      Mikrokontroler: "ATmega328P",
      "Tegangan kerja": "5 V",
      "Pin I/O": "14 digital, 6 analog",
      Antarmuka: "USB-B",
    },
  },
  {
    name: "Raspberry Pi Pico W",
    slug: "raspberry-pi-pico-w",
    category: "Edukasi & Maker",
    summary: "Board kecil dengan Wi-Fi untuk proyek yang butuh banyak GPIO dan harga ringan.",
    description:
      "Pico W memakai RP2040 dengan Wi-Fi 802.11n. Board ini bisa diprogram dengan MicroPython atau C/C++. Pilihan tepat untuk kelas pemrograman dan perangkat yang membutuhkan pin I/O banyak.",
    price: 115000,
    stock: "Tersedia",
    image: "/img/produk/pico-w.jpg",
    featured: 0,
    sort: 3,
    specs: {
      MCU: "RP2040, dual-core ARM Cortex-M0+",
      Konektivitas: "Wi-Fi 802.11n",
      Memori: "264 KB SRAM, 2 MB flash",
      Antarmuka: "Micro USB",
    },
  },
  {
    name: "Raspberry Pi 4 Model B 4GB",
    slug: "raspberry-pi-4-model-b-4gb",
    category: "Industri",
    summary: "Komputer papan tunggal untuk gateway lokal, dashboard, dan pemrosesan data.",
    description:
      "Raspberry Pi 4 Model B dengan RAM 4 GB dapat menjalankan Linux, broker MQTT, database, dan dashboard di satu perangkat. Gunakan catu daya resmi dan pendingin yang memadai untuk pemakaian terus-menerus.",
    price: 1250000,
    stock: "Tersedia",
    image: "/img/produk/raspberry-pi-4.jpg",
    featured: 1,
    sort: 4,
    specs: {
      SoC: "Broadcom BCM2711, quad-core Cortex-A72",
      RAM: "4 GB LPDDR4",
      Konektivitas: "Gigabit Ethernet, Wi-Fi, Bluetooth 5.0",
      Port: "2x micro HDMI, 2x USB 3.0, 2x USB 2.0",
    },
  },
  {
    name: "Sensor DHT22",
    slug: "sensor-dht22",
    category: "Rumah & Gedung",
    summary: "Sensor suhu dan kelembapan udara dengan antarmuka satu kabel data.",
    description:
      "DHT22 membaca suhu dan kelembapan udara untuk pemantauan ruangan. Modul ini sudah memiliki pull-up dan header pin, sehingga mudah dipakai dengan breadboard. Beri jeda antar pembacaan agar sensor stabil.",
    price: 65000,
    stock: "Tersedia",
    image: "/img/produk/dht22.jpg",
    featured: 1,
    sort: 5,
    specs: {
      "Rentang suhu": "-40 sampai 80 derajat Celsius",
      "Rentang kelembapan": "0 sampai 100 persen RH",
      "Tegangan kerja": "3.3 sampai 5 V",
      Antarmuka: "Digital satu kabel",
    },
  },
  {
    name: "Sensor BME280",
    slug: "sensor-bme280",
    category: "Rumah & Gedung",
    summary: "Suhu, kelembapan, dan tekanan udara dalam satu modul I2C.",
    description:
      "BME280 mengukur tiga parameter lingkungan dan mudah dipakai bersama sensor lain di bus I2C. Cocok untuk node cuaca dalam ruang, pemantauan panel, dan proyek kompensasi tekanan.",
    price: 95000,
    stock: "Tersedia",
    image: "/img/produk/bme280.jpg",
    featured: 0,
    sort: 6,
    specs: {
      Parameter: "Suhu, kelembapan, tekanan udara",
      Antarmuka: "I2C atau SPI",
      "Tegangan kerja": "3.3 V",
      Alamat: "0x76 atau 0x77",
    },
  },
  {
    name: "Sensor Kelembapan Tanah",
    slug: "sensor-kelembapan-tanah",
    category: "Pertanian",
    summary: "Probe tanah untuk memantau kelembapan pot, bedeng, atau kebun kecil.",
    description:
      "Sensor ini membaca kadar air di sekitar probe. Gunakan catu daya stabil dan lakukan kalibrasi di kondisi kering dan basah. Untuk pemakaian luar ruang, lindungi bagian elektronik dari air.",
    price: 55000,
    stock: "Tersedia",
    image: "/img/produk/soil-moisture.jpg",
    featured: 1,
    sort: 7,
    specs: {
      Parameter: "Kelembapan tanah",
      Keluaran: "Analog",
      "Tegangan kerja": "3.3 sampai 5 V",
      "Panjang probe": "Sekitar 15 cm",
    },
  },
  {
    name: "Modul RFID RC522",
    slug: "modul-rfid-rc522",
    category: "Edukasi & Maker",
    summary: "Pembaca kartu 13.56 MHz untuk absensi, akses ruang, dan proyek identitas.",
    description:
      "RC522 membaca kartu dan tag MIFARE pada jarak dekat. Modul ini memakai SPI dan tersedia banyak contoh kode. Cocok untuk tugas absensi atau prototipe kunci pintu.",
    price: 45000,
    stock: "Tersedia",
    image: "/img/produk/rfid-rc522.jpg",
    featured: 0,
    sort: 8,
    specs: {
      Frekuensi: "13.56 MHz",
      Antarmuka: "SPI",
      "Tegangan kerja": "3.3 V",
      "Kartu yang didukung": "MIFARE Classic, MIFARE Ultralight",
    },
  },
  {
    name: "Kit Gateway LoRaWAN",
    slug: "kit-gateway-lorawan",
    category: "Pertanian",
    summary: "Paket gateway dan antena untuk membangun jaringan sensor jarak jauh.",
    description:
      "Kit ini disusun untuk uji coba jaringan LoRaWAN di kebun atau area kampus. Isi paket mencakup modul gateway, antena, adaptor, dan panduan konfigurasi dasar. Ketersediaan mengikuti jadwal rakitan bengkel.",
    price: 1850000,
    stock: "Pre-order",
    image: "/img/produk/lora-gateway.jpg",
    featured: 0,
    sort: 9,
    specs: {
      Frekuensi: "Sesuai modul yang tersedia",
      Antarmuka: "Ethernet",
      "Isi paket": "Gateway, antena, adaptor, panduan",
      "Waktu rakitan": "3 sampai 5 hari kerja",
    },
  },
  {
    name: "Smart Plug Wi-Fi 16A",
    slug: "smart-plug-wifi-16a",
    category: "Rumah & Gedung",
    summary: "Stopkontak pintar untuk memantau dan mengatur perangkat listrik rumah.",
    description:
      "Smart plug ini mendukung beban hingga 16 A dan dapat dihubungkan ke jaringan Wi-Fi rumah. Gunakan aplikasi yang sesuai dengan modul di dalamnya, atau integrasikan lewat API jika tersedia.",
    price: 145000,
    stock: "Tersedia",
    image: "/img/produk/smart-plug.jpg",
    featured: 0,
    sort: 10,
    specs: {
      "Beban maksimum": "16 A",
      Konektivitas: "Wi-Fi 2.4 GHz",
      "Tegangan kerja": "220 sampai 240 V",
      Fitur: "Tombol fisik, pemantauan daya",
    },
  },
];

if (newsCount === 0) {
  const insert = db.prepare(`
    INSERT INTO news (title, slug, category, excerpt, content, image, author, status, featured, views, created_at, updated_at, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of news) {
    const status = item.status || "published";
    const publishedAt = status === "published" ? item.publishedAt : null;
    const stamp = publishedAt || "2026-11-16T09:00:00.000Z";
    insert.run(
      item.title,
      item.slug,
      item.category,
      item.excerpt,
      item.content,
      item.image,
      "Tim NEXA",
      status,
      item.featured,
      item.views,
      stamp,
      stamp,
      publishedAt,
    );
  }
  console.log(`Seed news: ${news.length} baris`);
}

if (productCount === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, slug, category, summary, description, price, stock, image, specs, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of products) {
    insert.run(
      item.name,
      item.slug,
      item.category,
      item.summary,
      item.description,
      item.price,
      item.stock,
      item.image,
      JSON.stringify(item.specs),
      item.featured,
      item.sort,
    );
  }
  console.log(`Seed products: ${products.length} baris`);
}

console.log(`Database siap di ${dbPath}`);
