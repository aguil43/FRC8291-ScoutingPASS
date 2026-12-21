// TBAInterface functions to pull data from TheBlueAlliance.com
var teams = null;
var schedule = null;
// La llave viene de resources/js/env.js (generado con tools/generate_env.py)
var authKey = (window.SCOUTING_ENV && window.SCOUTING_ENV.TBA_AUTH_KEY) || "";
if (!authKey) {
	console.warn("TBA_AUTH_KEY is empty: no data will be loaded from The Blue Alliance.");
}
// Last event requested per endpoint, so a late response can't overwrite a newer event
var latestEventRequest = {};

/**
 * Request event data from TBA. The result passed to the callback is
 * {ok: true, count} or {ok: false, reason, status}, where reason is one of
 * 'noevent', 'nokey', 'notfound', 'auth', 'network' or 'http'.
 */
function requestEventData(eventCode, path, store, callback) {
	function done(result) {
		if (callback) {
			callback(result);
		}
	}
	latestEventRequest[path] = eventCode;
	if (!eventCode) {
		done({ok: false, reason: "noevent"});
		return;
	}
	if (!authKey) {
		done({ok: false, reason: "nokey"});
		return;
	}
	var xmlhttp = new XMLHttpRequest();
	var url = "https://www.thebluealliance.com/api/v3/event/" + eventCode + path;
	xmlhttp.open("GET", url, true);
	xmlhttp.setRequestHeader("X-TBA-Auth-Key", authKey);
	xmlhttp.onreadystatechange = function() {
		if (this.readyState != 4) {
			return;
		}
		var status = this.status;
		if (status == 200) {
			var data;
			try {
				data = JSON.parse(this.responseText);
			} catch (err) {
				done({ok: false, reason: "http", status: status});
				return;
			}
			if (latestEventRequest[path] == eventCode) {
				store(data);
			}
			done({ok: true, count: data.length});
		} else {
			var reasons = {0: "network", 401: "auth", 404: "notfound"};
			done({ok: false, reason: reasons[status] || "http", status: status});
		}
	};
	// Send request
	xmlhttp.send();
}

/**
 * Get list of teams in event
 *
 * @param {eventCode} eventCode the event code (i.e. 2020caln) to pull the team list
 * @param {callback} callback optional, called once with the result of the request
 */
function getTeams(eventCode, callback) {
	requestEventData(eventCode, "/teams/simple", function(data) {
		teams = data;
	}, callback);
}

/**
 * Get schedule for event
 *
 * @param {eventCode} eventCode the event code (i.e. 2020caln) to pull the team list
 * @param {callback} callback optional, called once with the result of the request
 */
function getSchedule(eventCode, callback) {
	requestEventData(eventCode, "/matches/simple", function(data) {
		schedule = data;
	}, callback);
}
