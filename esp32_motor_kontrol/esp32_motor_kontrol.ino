#include <WiFi.h>
#include <WebServer.h>

// 1. Robotun Kendi Kuracağı İnternetsiz Wi-Fi Ağ Bilgileri
const char* ssid = "AfetRobotu_Ag";
const char* password = "12345678"; // En az 8 karakter olmalı

// Sabit IP Ayarı (Kişi 2'nin kontrol.js dosyasındaki IP ile birebir aynı)
IPAddress local_IP(192, 168, 4, 1);
IPAddress gateway(192, 168, 4, 1);
IPAddress subnet(255, 255, 255, 0);

WebServer server(80);

// 2. L298N Motor Sürücü Pin Tanımlamaları
const int solIleri = 26;
const int solGeri  = 27;
const int sagIleri = 14;
const int sagGeri  = 12;

void setup() {
  Serial.begin(115200);

  // Motor pinlerini çıkış olarak ayarla ve başlangıçta durdur
  pinMode(solIleri, OUTPUT);
  pinMode(solGeri, OUTPUT);
  pinMode(sagIleri, OUTPUT);
  pinMode(sagGeri, OUTPUT);
  motorlariDurdur();

  // Wi-Fi Access Point (Yerel Ağ) Başlatma
  WiFi.softAPConfig(local_IP, gateway, subnet);
  WiFi.softAP(ssid, password);

  Serial.println("Afet Robotu Yerel Wi-Fi Ağı Başlatıldı!");
  Serial.print("Robot IP Adresi: ");
  Serial.println(WiFi.softAPIP());

  // Kişi 2'nin kontrol.js dosyasından gelen web isteklerini tanımla
  server.on("/durum", HTTP_GET, durumBildir);
  server.on("/hareket", HTTP_GET, hareketKontrol);

  server.begin();
}

void loop() {
  server.handleClient(); // Gelen komutları sürekli dinle
}

// Tarayıcıya "Bağlı" yanıtı gönderir (CORS izni dahil)
void durumBildir() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "text/plain", "ESP32 Aktif");
}

// Kişi 2'nin arayüzünden gelen yön komutlarını işler
void hareketKontrol() {
  server.sendHeader("Access-Control-Allow-Origin", "*");

  if (server.hasArg("yon")) {
    String yon = server.arg("yon");
    Serial.println("Gelen Komut: " + yon);

    if (yon == "ILERI") {
      ileriGit();
    } else if (yon == "GERI") {
      geriGit();
    } else if (yon == "SOL") {
      solaDon();
    } else if (yon == "SAG") {
      sagaDon();
    } else {
      motorlariDurdur();
    }
    server.send(200, "text/plain", "Komut Uygulandi: " + yon);
  } else {
    server.send(400, "text/plain", "Yon parametresi eksik");
  }
}

// --- MOTOR HAREKET FONKSİYONLARI ---
void ileriGit() {
  digitalWrite(solIleri, HIGH); digitalWrite(solGeri, LOW);
  digitalWrite(sagIleri, HIGH); digitalWrite(sagGeri, LOW);
}

void geriGit() {
  digitalWrite(solIleri, LOW); digitalWrite(solGeri, HIGH);
  digitalWrite(sagIleri, LOW); digitalWrite(sagGeri, HIGH);
}

void solaDon() {
  digitalWrite(solIleri, LOW);  digitalWrite(solGeri, HIGH);
  digitalWrite(sagIleri, HIGH); digitalWrite(sagGeri, LOW);
}

void sagaDon() {
  digitalWrite(solIleri, HIGH); digitalWrite(solGeri, LOW);
  digitalWrite(sagIleri, LOW);  digitalWrite(sagGeri, HIGH);
}

void motorlariDurdur() {
  digitalWrite(solIleri, LOW); digitalWrite(solGeri, LOW);
  digitalWrite(sagIleri, LOW); digitalWrite(sagGeri, LOW);
}