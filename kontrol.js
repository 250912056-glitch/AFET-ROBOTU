
// ESP32 Yerel Ağ IP Adresleri
const ESP32_MOTOR_IP = "http://192.168.4.1";
const ESP32_CAM_IP = "http://192.168.4.2";
const ESP32_CAM_STREAM = `${ESP32_CAM_IP}:81/stream`;

let flasAcikMi = false;
let aktifKomut = "DUR";

// Sayfa açıldığında kamera yayınına ve robota bağlan
window.addEventListener("DOMContentLoaded", () => {
    const kameraImg = document.getElementById("esp32Kamera");
    if (kameraImg) {
        kameraImg.crossOrigin = "Anonymous";
        kameraImg.src = ESP32_CAM_STREAM;
    }
    baglantiKontrolEt();
});

// 1. Robot Wi-Fi Bağlantı Durumu Kontrolü
function baglantiKontrolEt() {
    const durumYazisi = document.getElementById("komutDurumu");
    fetch(`${ESP32_MOTOR_IP}/durum`, { method: "GET" })
        .then(res => {
            if (res.ok) {
                durumYazisi.innerText = "Robot Durumu: ESP32 Ağına Bağlı ✓";
                durumYazisi.style.color = "#68d391";
            }
        })
        .catch(() => {
            durumYazisi.innerText = "Robot Durumu: Donanım Bekleniyor (Test Modu Aktif)";
            durumYazisi.style.color = "#f6ad55";
        });
}

// 2. Robot Yön Kontrol Fonksiyonu
function komutGonder(yon) {
    if (aktifKomut === yon) return;
    aktifKomut = yon;

    const durumYazisi = document.getElementById("komutDurumu");
    durumYazisi.innerText = "Gönderilen Komut: " + yon;

    fetch(`${ESP32_MOTOR_IP}/hareket?yon=${yon}`)
        .catch(() => {
            console.log(`[Simülasyon] Robot Komutu: ${yon}`);
        });
}

// 3. Klavye Kontrolleri ve Otomatik Fren Güvenliği
document.addEventListener("keydown", (e) => {
    if (document.activeElement.tagName === "INPUT") return;
    if (e.key === "ArrowUp") komutGonder("ILERI");
    if (e.key === "ArrowDown") komutGonder("GERI");
    if (e.key === "ArrowLeft") komutGonder("SOL");
    if (e.key === "ArrowRight") komutGonder("SAG");
    if (e.key === " ") komutGonder("DUR");
});

document.addEventListener("keyup", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        komutGonder("DUR");
    }
});

// 4. ESP32-CAM Karanlık Enkaz Flaşı Kontrolü
function flasDegistir() {
    flasAcikMi = !flasAcikMi;
    const btn = document.getElementById("flasBtn");
    const durum = flasAcikMi ? "1" : "0";

    btn.innerText = flasAcikMi ? "💡 Enkaz Flaşını Kapat" : "💡 Enkaz Flaşını Aç";
    btn.style.background = flasAcikMi ? "#38a169" : "#d69e2e";
    btn.style.color = flasAcikMi ? "white" : "#1a202c";

    fetch(`${ESP32_CAM_IP}/flas?durum=${durum}`)
        .catch(() => {
            console.log(`[Simülasyon] Kamera Flaşı: ${flasAcikMi ? "AÇIK" : "KAPALI"}`);
        });
}

// 5. Kişi 4'ün Tablosuna Anlık Kamera Tespiti Gönderme
function kisiIsaretleVeGonder() {
    const notKutusu = document.getElementById("kameraNotu");
    const tespitNotu = notKutusu.value.trim() || "ESP32-CAM Canlı Tespit";

    if (typeof kameradanAnlikKareYakala === "function") {
        kameradanAnlikKareYakala(tespitNotu);
        notKutusu.value = "";
        alert("Görüntü karesi yakalandı ve Yönetim Tablosuna eklendi!");
    } else {
        alert("Hata: tablo.js dosyası bağlı değil!");
    }
}