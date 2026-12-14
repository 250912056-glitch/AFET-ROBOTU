
// Kişi 4 - Gelişmiş Veritabanı, Akıllı Eşkal Kontrolü ve Ortak Entegrasyon Motoru

let kayitlar = JSON.parse(localStorage.getItem('afet_kayitlari')) || [];

document.addEventListener("DOMContentLoaded", () => {
    tabloyuCiz();
});

// Diğer sayfalardan (Kişi 1'in formu veya Kişi 2'nin kamerası) veri eklendiğinde tabloyu anında günceller
window.addEventListener('storage', (event) => {
    if (event.key === 'afet_kayitlari') {
        kayitlar = JSON.parse(event.newValue) || [];
        tabloyuCiz();
    }
});

function tabloyuCiz() {
    const tbody = document.getElementById("tabloVerileri");
    const sayac = document.querySelector(".kayit-sayaci");
    
    tbody.innerHTML = "";
    sayac.innerText = `Toplam Kayıt: ${kayitlar.length}`;

    kayitlar.forEach(kisi => {
        let durumSinifi = "bekliyor";
        if (kisi.durum === "Eşleşti ✓") durumSinifi = "eslesti";
        if (kisi.durum === "Yeni Tespit") durumSinifi = "kamera-tespit";

        const satir = document.createElement("tr");
        satir.innerHTML = `
            <td><img src="${kisi.foto}" style="width:45px; height:45px; border-radius:6px; object-fit:cover; border:1px solid #cbd5e0;"></td>
            <td><strong>${kisi.adSoyad}</strong></td>
            <td>${kisi.eskal}</td>
            <td>${kisi.iletisim}</td>
            <td>${kisi.kaynak}</td>
            <td><span class="durum-etiket ${durumSinifi}">${kisi.durum}</span></td>
            <td>
                ${kisi.durum !== "Eşleşti ✓" 
                    ? `<button onclick="kisiEslestir(${kisi.id})" style="padding:5px 10px; background:#2b6cb0; color:white; border:none; border-radius:4px; cursor:pointer; margin-right:4px;">Eşleştir</button>` 
                    : `<span style="color:#22543d; font-weight:bold; margin-right:6px;">Onaylandı</span>`}
                <button onclick="kisiSil(${kisi.id})" style="padding:5px 8px; background:#e53e3e; color:white; border:none; border-radius:4px; cursor:pointer;">Sil</button>
            </td>
        `;
        tbody.appendChild(satir);
    });
}

// Kişi 1 (Form) ve Kişi 2 (Kamera) bu fonksiyonu çağırarak tabloya veri gönderecek
function sistemeVeriEkle(adSoyad, fotoUrl, eskal, iletisim, kaynak) {
    const yeniKisi = {
        id: Date.now(),
        foto: fotoUrl || "https://via.placeholder.com/45?text=Yok",
        adSoyad: adSoyad,
        eskal: eskal,
        iletisim: iletisim || "-",
        kaynak: kaynak,
        durum: kaynak.includes("Kamera") ? "Yeni Tespit" : "Aranıyor"
    };

    kayitlar.push(yeniKisi);
    verileriKaydet();

    // Eğer yeni gelen veri kameradan (Yol B) geldiyse, formdaki kayıtlarla otomatik eşkal kontrolü yap
    if (kaynak.includes("Kamera")) {
        akilliEskalKontrolu(yeniKisi);
    }
}

// Eşkal metnindeki anahtar kelimeleri karşılaştırıp operatöre uyarı verir
function akilliEskalKontrolu(kameraKaydi) {
    const kameraKelimeleri = kameraKaydi.eskal.toLowerCase().split(/[\s,]+/);
    
    kayitlar.forEach(formKaydi => {
        if (formKaydi.durum === "Aranıyor") {
            const formEskal = formKaydi.eskal.toLowerCase();
            // 3 harften uzun ortak bir kelime (örn: "mavi", "mont", "kırmızı", "blok") varsa uyar
            const ortakKelime = kameraKelimeleri.find(kelime => kelime.length > 3 && formEskal.includes(kelime));
            
            if (ortakKelime) {
                alert(`⚠️ OLASI EŞLEŞME TESPİT EDİLDİ!\n\nKamera Tespiti: ${kameraKaydi.adSoyad} (${kameraKaydi.eskal})\nKayıp Formu: ${formKaydi.adSoyad} (${formKaydi.eskal})\nOrtak İpucu: "${ortakKelime}"`);
            }
        }
    });
}

function kisiEslestir(id) {
    const hedefKisi = kayitlar.find(k => k.id === id);
    if (hedefKisi) {
        hedefKisi.durum = "Eşleşti ✓";
        hedefKisi.kaynak = "Form + Kamera Eşleşmesi";
        verileriKaydet();
    }
}

function kisiSil(id) {
    kayitlar = kayitlar.filter(k => k.id !== id);
    verileriKaydet();
}

function verileriKaydet() {
    localStorage.setItem('afet_kayitlari', JSON.stringify(kayitlar));
    tabloyuCiz();
}