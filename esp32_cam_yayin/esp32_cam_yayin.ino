#include "esp_camera.h"
#include <WiFi.h>
#include <WebServer.h>

// 1. Kişi 3'ün Motor ESP32'sinin Kurduğu Yerel Wi-Fi Ağına Bağlanma Bilgileri
const char* ssid = "AfetRobotu_Ag";
const char* password = "12345678";

// Sabit IP Ayarı (Kişi 2'nin kontrol.js dosyasındaki ESP32_CAM_IP ile birebir aynı)
IPAddress local_IP(192, 168, 4, 2);
IPAddress gateway(192, 168, 4, 1);
IPAddress subnet(255, 255, 255, 0);

// AI-Thinker ESP32-CAM Standart Kamera Pinleri ve LED Flaş Pini
#define FLASH_LED_PIN 4
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

WebServer camServer(80);
WiFiServer streamServer(81);

void setup() {
  Serial.begin(115200);
  pinMode(FLASH_LED_PIN, OUTPUT);
  digitalWrite(FLASH_LED_PIN, LOW); // Başlangıçta flaş kapalı

  // Kamera Donanım Yapılandırması
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_VGA; // 640x480 akıcı yayın çözünürlüğü
  config.jpeg_quality = 12;
  config.fb_count = 1;

  if (esp_camera_init(&config) != ESP_OK) {
    Serial.println("Kamera baslatilamadi!");
    return;
  }

  // Sabit IP ile Robotun Yerel Ağına Bağlan
  WiFi.config(local_IP, gateway, subnet);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nESP32-CAM Robot Agina Baglandi! IP: 192.168.4.2");

  // Kişi 2'nin Arayüzündeki Flaş Butonunu Dinle
  camServer.on("/flas", HTTP_GET, flasKontrol);
  camServer.begin();
  streamServer.begin();
}

void loop() {
  camServer.handleClient();
  canliYayinGonder();
}

// Kişi 2'nin "Enkaz Flaşını Aç/Kapat" Butonu İçin Kontrol Fonksiyonu
void flasKontrol() {
  camServer.sendHeader("Access-Control-Allow-Origin", "*");
  if (camServer.hasArg("durum")) {
    String durum = camServer.arg("durum");
    digitalWrite(FLASH_LED_PIN, durum == "1" ? HIGH : LOW);
    camServer.send(200, "text/plain", "Flas Guncellendi");
  } else {
    camServer.send(400, "text/plain", "Parametre eksik");
  }
}

// Port 81 Üzerinden MJPEG Canlı Video Akışı Gönderir
void canliYayinGonder() {
  WiFiClient client = streamServer.available();
  if (!client) return;

  String req = client.readStringUntil('\r');
  client.flush();

  client.println("HTTP/1.1 200 OK");
  client.println("Content-Type: multipart/x-mixed-replace; boundary=frame");
  client.println("Access-Control-Allow-Origin: *");
  client.println();

  while (client.connected()) {
    camServer.handleClient(); // Yayın sırasında flaş komutlarını da yakala
    camera_fb_t *fb = esp_camera_fb_get();
    if (!fb) continue;

    client.println("--frame");
    client.println("Content-Type: image/jpeg");
    client.println("Content-Length: " + String(fb->len));
    client.println();
    client.write(fb->buf, fb->len);
    client.println();

    esp_camera_fb_return(fb);
    delay(30);
  }
}