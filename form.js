function ihbariGonder(event) {
    event.preventDefault(); // Sayfanın yenilenip verilerin kaybolmasını engeller

    const adSoyad = document.getElementById("adSoyad").value.trim();
    const eskalKonum = document.getElementById("eskalKonum").value.trim();
    const telefon = document.getElementById("telefon").value.trim();
    const fotoInput = document.getElementById("fotoSecici");

    // Kişi 4'ün tablo.js dosyasının bağlı olup olmadığını kontrol et
    if (typeof sistemeVeriEkle !== "function") {
        alert("Hata: tablo.js dosyası bulunamadı!");
        return;
    }

    // Eğer kullanıcı bilgisayardan fotoğraf seçtiyse Base64 formatına çevirip kaydeder
    if (fotoInput.files && fotoInput.files[0]) {
        const okuyucu = new FileReader();
        okuyucu.onload = function(e) {
            const fotoVerisi = e.target.result;
            sistemeVeriEkle(adSoyad, fotoVerisi, eskalKonum, telefon, "Vatandaş Formu (Yol A)");
            formuTemizleVeBilgilendir();
        };
        okuyucu.readAsDataURL(fotoInput.files[0]);
    } else {
        // Fotoğraf seçilmediyse boş gönderir (tablo.js varsayılan simge koyar)
        sistemeVeriEkle(adSoyad, "", eskalKonum, telefon, "Vatandaş Formu (Yol A)");
        formuTemizleVeBilgilendir();
    }
}

function formuTemizleVeBilgilendir() {
    document.getElementById("ihbarFormu").reset();
    alert("Kayıp ihbarı başarıyla alındı ve Yönetim Tablosuna eklendi!");
}