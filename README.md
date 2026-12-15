# Afet Robotu - Komuta Merkezi

Afet Robotu, kayıp kişi ihbarlarını kabul eden, ESP32-CAM üzerinden canlı görüntü sağlayan, robotu yerel ağ üzerinden yöneten ve gelen kayıtları yönetim tablosunda incelemeye yardımcı olan tarayıcı tabanlı bir prototiptir.

## Modüller

| Sayfa | İşlev |
| --- | --- |
| `index.html` | Tüm modüllere erişim sağlayan ana komuta merkezi |
| `form.html` / `form.js` | Kayıp kişi adı, eşkalı, son görülen konumu, iletişim bilgisi ve isteğe bağlı fotoğrafı alır |
| `kontrol.html` / `kontrol.js` | ESP32-CAM canlı yayını, flaş kontrolü, yön tuşları ve klavye kontrolleri |
| `tablo.html` / `tablo.css` / `tablo.js` | Kayıtları listeler, eşleştirme onayı verir veya kaydı siler |
| `esp32_motor_kontrol/esp32_motor_kontrol.ino` | Motor sürücüyü ve `/durum` ile `/hareket` uç noktalarını yöneten ESP32 yazılımı |
| `esp32_cam_yayin/esp32_cam_yayin.ino` | ESP32-CAM görüntü akışı ve flaş LED kontrolü yazılımı |

## Özellikler

- Kayıp bildirimi üzerinden kişi, eşkal, konum, iletişim ve fotoğraf kaydı oluşturur.
- Robot yön kontrolünü ileri, geri, sol, sağ ve dur komutlarıyla sağlar.
- Klavye ok tuşlarıyla hareket eder; `Boşluk` tuşu robotu durdurur.
- ESP32-CAM canlı görüntüyü `192.168.4.2:81/stream` adresinden gösterir.
- LED flaşı yerel ağ üzerinden açıp kapatır.
- Yönetim tablosunda toplam kayıt sayısını gösterir.
- Kayıtları **Eşleştir** veya **Sil** işlemleriyle yönetir.
- Kamera kaydı, `3` karakterden uzun ortak bir eşkal kelimesi bulursa olası eşleşme uyarısı verir.
- Verileri tarayıcıdaki `localStorage` alanına kaydeder ve aynı kaynağı kullanan açık sekmeleri dinler.

## Çalıştırma

Kurulum veya paket yükleme gerektirmez.

1. Projeyi bilgisayara indirin veya klonlayın.
2. `index.html` dosyasını güncel bir web tarayıcısıyla açın.
3. Ana ekrandan form, robot kontrol paneli veya yönetim tablosuna erişin.

Web sayfalarını bir sunucu üzerinden çalıştırmak istiyorsanız proje klasöründe şu komutu kullanabilirsiniz:

```powershell
python -m http.server 8000
```

Ardından `http://localhost:8000/index.html` adresini açın.

## ESP32 Kurulumu

ESP32 kodları Arduino IDE veya uyumlu ESP32 araçlarıyla derlenebilir.

1. ESP32 motor kartına `esp32_motor_kontrol.ino` dosyasını yükleyin.
2. ESP32-CAM kartına `esp32_cam_yayin.ino` dosyasını yükleyin.
3. Motor kartını, tanımlı L298N motor sürücü pinlerine göre bağlayın.
4. Bilgisayarınızı `AfetRobotu_Ag` kablosuz ağına bağlayın.
5. Parola: `12345678`

### Ağ ve donanım adresleri

| Bileşen | IP veya bilgi |
| --- | --- |
| Wi-Fi ağı | `AfetRobotu_Ag` |
| Motor ESP32 | `192.168.4.1` |
| ESP32-CAM | `192.168.4.2` |
| Kamera akışı | `http://192.168.4.2:81/stream` |

Motor ESP32 varsayılan olarak motor pinlerini başlangıçta durdurur ve şu uç noktaları sunar:

- `http://192.168.4.1/durum`
- `http://192.168.4.1/hareket?yon=ILERI`
- `http://192.168.4.1/hareket?yon=GERI`
- `http://192.168.4.1/hareket?yon=SOL`
- `http://192.168.4.1/hareket?yon=SAG`
- `http://192.168.4.1/hareket?yon=DUR`

ESP32-CAM `http://192.168.4.2/flas?durum=1` ile flaşı açar ve `durum=0` ile flaşı kapatır.

## Kayıtlar ve eşleştirme

İhbar formu, `sistemeVeriEkle` fonksiyonunu çağırarak kayıtları tarayıcının `afet_kayitlari` anahtarına ekler. Fotoğraf seçilmezse tablo varsayılan bir placeholder gösterir.

```js
sistemeVeriEkle(
  "Örnek Kişi",
  "",
  "Mavi mont, merkez meydanı civarı",
  "0500 000 00 00",
  "Vatandaş Formu (Yol A)"
);
```

Fonksiyon parametreleri sırasıyla ad soyad, fotoğraf URL/verisi, eşkal veya konum, iletişim bilgisi ve kaynak bilgisidir.

> Not: Mevcut kontrol ekranındaki kamera tespit butonu, henüz tanımlanmamış `kameradanAnlikKareYakala` fonksiyonunu çağırır. Bu nedenle görünümü çalışan prototipte bu butonla otomatik tablo kaydı oluşturulmaz; kayıt aktarımı için önce bu fonksiyonun `sistemeVeriEkle` ile bağlanması gerekir.

## Veri saklama ve gizlilik

- Kayıtlar sunucuya gönderilmez.
- Veriler yalnızca açıldığı tarayıcının `localStorage` alanında saklanır.
- Tarayıcı önbelleği veya yerel veriler temizlenirse kayıtlar silinir.
- Aynı yerel ağdaki başka cihazlara veya kullanıcılara otomatik veri paylaşımı yapılmaz.
- Otomatik eşkal uyarıları yalnızca olası bir ipucu sağlar; kesin eşleşme yetkili kişilerce doğrulanmalıdır.

Bu proje prototiptir. Gerçek bir afet müdahale sisteminde kullanılmadan önce güvenli veri saklama, erişim kontrolü, yedekleme, hata yönetimi, veri aktarımı ve ilgili mevzuat gereksinimleri değerlendirilmelidir.

## Teknolojiler

- HTML5 ve CSS
- Vanilla JavaScript
- Tarayıcı `localStorage` API'si
- ESP32 Arduino Core
- `WiFi.h` ve `WebServer.h`
- ESP32-CAM kamera kütüphanesi
