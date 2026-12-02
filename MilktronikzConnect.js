const mzcon = {logNo: 0};
mzcon.utf8_encoder = new TextEncoder();
mzcon.utf8_decoder = new TextDecoder();
mzcon.USB_VENDOR_ID = 0x2341; // For Arduino. 0x2e8a for pico
mzcon.SER_SSID = "S"
mzcon.SER_PASSWORD = "P";
mzcon.SER_MESSAGE = "M";
mzcon.SER_READY = "R";
mzcon.SER_CONFIRM = "C";

mzcon.log = function(message) {
	const logTextarea = document.getElementById("log-textarea");
	logTextarea.innerHTML += "[" + mzcon.logNo++ + "] " + message + "\n";
};

mzcon.await_confirm = async function(reader) {
	mzcon.log("Browser -> Awaiting confirmation.");

	received = "";

	console.log("await_confirm");

	while(true) {
		console.log("reading");
		read = await reader.read();

		received += mzcon.utf8_decoder.decode(read.value);

		console.log(received);

		if(read.done) {
			switch(received[0]) {
				case mzcon.SER_MESSAGE:
					mzcon.log("Low Milk Detector -> " + read.value.slice(1));
					break;
				case mzcon.SER_CONFIRM:
					mzcon.log("Browser -> Received confirmation.");
					return;
			}
		}
	}
};

mzcon.wait_to_clear = async function(port) {
	while(!(await port.getSignals().dataSetReady));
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

					// await mzcon.wait_to_clear(port);

					mzcon.log("Browser -> Sending SSID.");
					for(int i = 0; i < 255; i++)
						await writer.write(mzcon.utf8_encoder.encode(mzcon.SER_SSID + ssid));
					await mzcon.await_confirm(reader);

					// await mzcon.wait_to_clear(port);

					mzcon.log("Browser -> Sending Password.");
					for(int i = 0; i < 255; i++)
						await writer.write(mzcon.utf8_encoder.encode(mzcon.SER_PASSWORD + password));
					await mzcon.await_confirm(reader);

					// await mzcon.wait_to_clear(port);

					mzcon.log("Browser -> Sending ready.");
					for(int i = 0; i < 255; i++)
						await writer.write(mzcon.utf8_encoder.encode(mzcon.READY));
					await mzcon.await_confirm(reader);

					mzcon.log("Done.");

					reader.releaseLock();
					writer.releaseLock();
					await port.close();
				}
			)
	} catch (error) {
		mzcon.log("Browser -> Error: " + error);
	}
};
