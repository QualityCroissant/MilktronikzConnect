const mzcon = {logNo: 0};
mzcon.utf8_encoder = new TextEncoder();
mzcon.USB_VENDOR_ID = 0x2341; // For Arduino. 0x2e8a for pico
mzcon.SER_SSID = "S"
mzcon.SER_PASSWORD = "P";
mzcon.SER_MESSAGE = "M";
mzcon.SER_DISCONNECT = "D";
mzcon.SER_READY = "R";

mzcon.log = function(message) {
	const logTextarea = document.getElementById("log-textarea");
	logTextarea.innerHTML += "[" + mzcon.logNo++ + "] " + message + "\n";
};

mzcon.transmit_cb = function() {
	const ssid = document.getElementById("ssid").value;
	const password = document.getElementById("password").value;

	try {
		navigator.serial
			.requestPort ()
			.then (
				async (port) => {
					await port.open({baudRate: 9600});
					reader = port.readable.getReader();
					writer = port.writable.getWriter();

					sentSSID = false;
					sentPassword = false;
					disconnect = false;
					receivedSSID = false;
					receivedPassword = false;

					while(!disconnect) {
						if(read = reader.read().value) {
							switch(read[0]) {
								case mzcon.SER_MESSAGE:
									mzcon.log("Low Milk Detector -> " + read.slice(1));
									break;
								case mzcon.SER_DISCONNECT:
									mzcon.log("Browser -> Received disconnect.");
									disconnect = true;
									break;
								case mzcon.SER_SSID:
									mzcon.log("Browser -> Received confirmation.");
									receivedSSID = true;
									break;
								case mzcon.SER_PASSWORD:
									mzcon.log("Browser -> Received confirmation.");
									receivedPassword = true;
							}
						} else if(!sentSSID) {
							mzcon.log("Browser -> Sending SSID.");
							await writer.write(mzcon.utf8_encoder.encode(mzcon.SER_SSID + ssid));
							sentSSID = true;
							mzcon.log("Browser -> Awaiting confirmation.");
						} else if(!sentPassword && receivedSSID) {
							mzcon.log("Browser -> Sending Password.");
							await writer.write(mzcon.utf8_encoder.encode(mzcon.SER_PASSWORD + password));
							sentPassword = true;
							mzcon.log("Browser -> Awaiting confirmation.");
						} else if(receivedPassword) {
							mzcon.log("Browser -> Sending ready.");
							await writer.write(mzcon.utf8_encoder.encode(ser.READY));
						}
					}

					reader.releaseLock();
					writer.releaseLock();
					await port.close();
				}
			)
	} catch (error) {
		mzcon.log("Browser -> Error: " + error);
	}
};
