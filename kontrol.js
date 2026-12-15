// ESP32 Yerel Ağ IP Adresleri (3. ve 4. Haftada Kişi 3 ile netleştirilecek)
const ESP32_MOTOR_IP = "http://192.168.4.1";
const ESP32_CAM_STREAM = "http://192.168.4.2:81/stream";

// Sayfa açıldığında kamera yayınına bağlanmayı dener
window.addEventListener("DOMContentLoaded", () => {
    const kameraImg = document.getElementById("esp32Kamera");
    if (kameraImg) {
        kameraImg.src = ESP32_CAM_STREAM;
    }
});

// 1. Robot Yön Kontrol Fonksiyonu
function komutGonder(yon) {
    const durumYazisi = document.getElementById("komutDurumu");
    durumYazisi.innerText = "Gönderilen Komut: " + yon;

    // ESP32 Wi-Fi ağına bağlıyken robota HTTP isteği atar
    fetch(`${ESP32_MOTOR_IP}/hareket?yon=${yon}`)
        .catch(() => {
            // Donanım henüz bağlı değilken konsolda simülasyon gösterir
            console.log(`[Simülasyon] Robot komutu: ${yon}`);
        });
}

// 2. Klavye Yön Tuşları Desteği (Operatör kolaylığı için)
document.addEventListener("keydown", (e) => {
    if (document.activeElement.tagName === "INPUT") return; // Not yazarken robotu hareket ettirme
    if (e.key === "ArrowUp") komutGonder("ILERI");
    if (e.key === "ArrowDown") komutGonder("GERI");
    if (e.key === "ArrowLeft") komutGonder("SOL");
    if (e.key === "ArrowRight") komutGonder("SAG");
    if (e.key === " ") komutGonder("DUR");
});

// 3. Kişi 4'ün Tablosuna Anlık Kamera Tespiti Gönderme (Yol B Entegrasyonu)
function kisiIsaretleVeGonder() {
    const notKutusu = document.getElementById("kameraNotu");
    const tespitNotu = notKutusu.value.trim() || "ESP32-CAM Canlı Tespit";

    // Kişi 4'ün tablo.js dosyasında yazdığı fonksiyonu doğrudan çağırır
    if (typeof kameradanAnlikKareYakala === "function") {
        kameradanAnlikKareYakala(tespitNotu);
        notKutusu.value = "";
        alert("Tespit yakalandı ve Yönetim Tablosuna eklendi!");
    } else {
        alert("Hata: tablo.js dosyası bulunamadı!");
    }
}