const mzcon = {logNo: 0};

mzcon.log = function(message) {
	const logTextarea = document.getElementById("log-textarea");
	logTextarea.innerHTML += "[" + mzcon.logNo++ + "] " + message + "\n";
};

mzcon.transmit_cb = function() {
	const ssid = document.getElementById("ssid").value;
	const password = document.getElementById("password").value;
};
