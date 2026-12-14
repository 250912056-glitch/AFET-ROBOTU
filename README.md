# Afet Robotu - Acil Durum Yönetim Tablosu

Afet Robotu, kayıp kişi formlarından ve kamera tespitlerinden gelen kayıtları tek bir tabloda görüntülemek ve operatörün olası eşleşmeleri incelemesine yardımcı olmak için hazırlanmış basit bir web arayüzüdür.

## Özellikler

- Kişi fotoğrafı, ad soyad, eşkal/konum, iletişim bilgisi, kaynak ve durum bilgilerini listeler.
- Toplam kayıt sayısını gösterir.
- Kayıtları **Eşleştir** veya **Sil** işlemleriyle yönetir.
- Kamera kaydının eşkal metni ile aranıyor durumundaki kayıtların eşkal metninde üç harften uzun ortak kelime bulursa operatöre uyarı verir.
- Kayıtları tarayıcının `localStorage` alanında saklar ve aynı kaynağı kullanan diğer açık sekmelerdeki değişiklikleri dinler.

## Proje dosyaları

| Dosya | Açıklama |
| --- | --- |
| `tablo.html` | Yönetim tablosunun HTML yapısı |
| `tablo.css` | Sayfanın görünümü |
| `tablo.js` | Kayıtları görüntüleme, saklama ve eşleştirme işlemleri |

## Çalıştırma

Kurulum veya paket yükleme gerekmez.

1. Projeyi bilgisayarınıza indirin veya klonlayın.
2. `tablo.html` dosyasını güncel bir web tarayıcısında açın.

Kayıt ekleme işlevi, diğer form veya kamera sayfalarının `tablo.js` dosyasını aynı tarayıcı kaynağında yüklemesini ve `sistemeVeriEkle` fonksiyonunu çağırmasını bekler. Bu dosyalar henüz projede bulunmuyorsa tablo başlangıçta boş görünür.

```js
sistemeVeriEkle(
  "Örnek Kişi",
  "https://example.com/fotograf.jpg",
  "Mavi mont, merkez meydanı civarı",
  "0500 000 00 00",
  "Kayıp Kişi Formu"
);
```

Fonksiyon parametreleri sırasıyla ad soyad, fotoğraf URL'si, eşkal/konum, iletişim bilgisi ve kaynak bilgisidir. Fotoğraf veya iletişim bilgisi yoksa kod varsayılan değer kullanır.

## Kayıt ve gizlilik

Kayıtlar sunucuya gönderilmez; bu tarayıcıdaki `afet_kayitlari` adlı `localStorage` anahtarında saklanır. Tarayıcı verileri temizlenirse kayıtlar da silinir. Başka cihazlarla veya kullanıcılarla otomatik veri paylaşımı yapılmaz.

Bu proje bir prototiptir; gerçek bir afet müdahale sistemi yerine kullanılmamalıdır. Kişisel ve hassas verileri gerçek kişilerle kullanmadan önce güvenli saklama, erişim kontrolü, yedekleme ve ilgili mevzuat gereksinimlerini değerlendirin. Otomatik eşkal uyarıları yalnızca olası ipucu sunar; eşleşmeler yetkili kişilerce doğrulanmalıdır.

## Teknolojiler

- HTML
- CSS
- JavaScript
- Tarayıcı `localStorage` API'si
