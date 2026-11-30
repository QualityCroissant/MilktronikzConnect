const mzcon = {logNo: 0};
mzcon.USB_VENDOR_ID = 0x2341; // For Arduino. 0x2e8a for pico
// mzcon.webserial = new WebSerialPort();

mzcon.log = function(message) {
	const logTextarea = document.getElementById("log-textarea");
	logTextarea.innerHTML += "[" + mzcon.logNo++ + "] " + message + "\n";
};

mzcon.transmit_cb = function() {
	const ssid = document.getElementById("ssid").value;
	const password = document.getElementById("password").value;

	if("serial" in navigator) {
		console.log("WEBSERIAL YES");
	} else {
		console.log("WEBSERIAL NO");
	}

	navigator.serial
		.requestPort (
			{
				filters: [
					{USB_VENDOR_ID}
				]
			}
		)
		.then (
			(port) => {
				console.log(port);
			}
		)
		.catch (
			(e) => {
				
			}
		)
};
