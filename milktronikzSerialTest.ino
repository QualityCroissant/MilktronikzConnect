// TODO: ADD START CONFIRMATION

#define SER_SSID 'S'
#define SER_PASSWORD 'P'
#define SER_MESSAGE 'M'
#define SER_CONFIRM 'C'
#define SER_READY 'R'

#define RECEIVED_SSID 0
#define RECEIVED_PASSWORD 1
#define RECEIVED_READY 2

struct wifi_data {
  char ssid[512];
  char password[512];
  unsigned char state;
//  bool messaging;
} wifi = (struct wifi_data) {
  {0}
};

void setup() {
  Serial.begin(9600);
//  wifi.state = RESTING;
}

void loop() {
  char readBuff[512] = {0};

    switch(wifi.state) {
//      case RESTING:
//        break;
      case RECEIVED_SSID:
        Serial.println("MReceived SSID. ");
//        Serial.println(wifi.ssid);
        Serial.println("S");
        break;
      case RECEIVED_PASSWORD:
        Serial.println("MReceived Password. ");
//        Serial.println(wifi.password);
        Serial.println("P");
        break;
      case RECEIVED_READY:
        Serial.println("MSuccessfully connected to WiFi!");
        Serial.println("R");
        break;
    }

  if(!Serial.available())
    return;

  strcpy(readBuff, Serial.readString().c_str());

  switch(readBuff[0]) {
    case SER_SSID:
      strcpy(wifi.ssid, &readBuff[0] + 1);
      wifi.state = RECEIVED_SSID;
      break;
    case SER_PASSWORD:
      strcpy(wifi.password, &readBuff[0] + 1);
      wifi.state = RECEIVED_PASSWORD;
      break;
    case SER_READY:
      // (Attempt to connect to wifi)
      wifi.state = RECEIVED_READY;
      break;
  }
}
//
//void loop() {
//  char readBuff[512] = {0}, inputChar;
//  short i;
//
//  for(i = 0; (inputChar = Serial.read()) != '\n'; i++) {
//    if(inputChar != -1)
//      readBuff[i] = inputChar;
//  }
//
//  readBuff[i] = '\0';
//
//  switch(readBuff[0]) {
//    case SER_SSID:
//      strcpy(wifi.ssid, &readBuff[0] + 1);
//      Serial.print("MReceived SSID. [");
//      Serial.print(wifi.ssid);
//      Serial.println("]");
//      Serial.println("C");
//      break;
//    case SER_PASSWORD:
//      strcpy(wifi.password, &readBuff[0] + 1);
//      Serial.print("MReceived Password. [");
//      Serial.print(wifi.password);
//      Serial.println("]");
//      Serial.println("C");
//      break;
//    case SER_READY:
//      // (Attempt to connect to wifi)
//      Serial.println("MSuccessfully connected to WiFi!");
//      Serial.println("C");
//  }
//}
