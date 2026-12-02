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

mzcon.read_until_newline = async function(reader) {
	buff = ""

	while((newlineIndex = buff.indexOf("\n")) == -1) {
		buff += mzcon.utf8_decoder.decode((await reader.read()).value);
	}

	return buff.slice(0, newlineIndex);
}

mzcon.await_confirm = async function(reader) {
	mzcon.log("Browser -> Awaiting confirmation.");

	console.log("await_confirm");

	while(true) {
		console.log("reading");

		// read = mzcon.utf8_decoder.decode((await reader.read()).value);
		read = await mzcon.read_until_newline(reader);

		console.log(read);

		switch(read[0]) {
			case mzcon.SER_MESSAGE:
				mzcon.log("Low Milk Detector -> " + read.slice(1));
				break;
			case mzcon.SER_CONFIRM:
				mzcon.log("Browser -> Received confirmation.");
				return;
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
					for(i = 0; i < 255; i++)
						await writer.write(mzcon.utf8_encoder.encode(mzcon.SER_SSID + ssid));
					await mzcon.await_confirm(reader);

					// await mzcon.wait_to_clear(port);

					mzcon.log("Browser -> Sending Password.");
					for(i = 0; i < 255; i++)
						await writer.write(mzcon.utf8_encoder.encode(mzcon.SER_PASSWORD + password));
					await mzcon.await_confirm(reader);

					// await mzcon.wait_to_clear(port);

					mzcon.log("Browser -> Sending ready.");
					for(i = 0; i < 255; i++)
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
