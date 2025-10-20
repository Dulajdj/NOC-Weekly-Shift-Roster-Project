(function () {
	const clearAllBtn = document.getElementById('clearAllBtn');
	const rosterForm = document.getElementById('rosterForm');
	const weekStartInput = document.getElementById('weekStart');
	const titleInput = document.getElementById('title');
	const dayBody = document.getElementById('dayBody');

	const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

	clearAllBtn.addEventListener('click', function () {
		if (confirm('Clear all fields?')) {
			dayBody.querySelectorAll('input[type="text"]').forEach(function (el) { el.value = ''; });
		}
	});

	function parseList(value) {
		return value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
	}

	async function getLogoDataUrl() {
		// Auto-use static logo file if present
		try {
			const resp = await fetch('assets/img/logo.png', { cache: 'no-cache' });
			if (!resp.ok) return null;
			const blob = await resp.blob();
			return await new Promise(function(resolve){
				const r = new FileReader();
				r.onload = function(ev){ resolve(ev.target.result); };
				r.onerror = function(){ resolve(null); };
				r.readAsDataURL(blob);
			});
		} catch (e) { return null; }
	}

	rosterForm.addEventListener('submit', async function (e) {
		e.preventDefault();
		const weekStart = weekStartInput.value;
		if (!weekStart) {
			alert('Please select the week start date');
			return;
		}

		const schedule = {};
		days.forEach(function(d){
			schedule[d] = {
				day: parseList(document.querySelector(`input[name="${d}_day"]`).value || ''),
				night10_2: parseList(document.querySelector(`input[name="${d}_n102"]`).value || ''),
				night2_6: parseList(document.querySelector(`input[name="${d}_n26"]`).value || '')
			};
		});

		const title = (titleInput && titleInput.value) || 'Weekly Shift Roster - NOC';
		const logoDataUrl = await getLogoDataUrl();
		localStorage.setItem('weeklyRoster_v2', JSON.stringify({ weekStart, schedule, title, logoDataUrl }));
		window.location.href = 'roster.html';
	});
})();


