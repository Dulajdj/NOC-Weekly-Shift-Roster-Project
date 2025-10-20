(function () {
    const rosterBody = document.getElementById('rosterBody');
    const weekRangeEl = document.getElementById('weekRange');
    const logoImg = document.getElementById('logoImg');
    const titleText = document.getElementById('titleText');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const exportArea = document.getElementById('exportArea');
    const addDataBtn = document.getElementById('addDataBtn');
    const daySelect = document.getElementById('daySelect');
    const dayShiftInput = document.getElementById('dayShift');
    const night10_2Input = document.getElementById('night10_2');
    const night2_6Input = document.getElementById('night2_6');

    const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const dayLabels = {
        mon: 'Monday',
        tue: 'Tuesday',
        wed: 'Wednesday',
        thu: 'Thursday',
        fri: 'Friday',
        sat: 'Saturday',
        sun: 'Sunday'
    };

    function formatDate(d) {
        return d.toISOString().slice(0, 10);
    }

    function parseISO(dateStr) {
        const parts = dateStr.split('-');
        return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    }

    function computeWeekRange(weekStartStr) {
        const start = parseISO(weekStartStr);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        return `${formatDate(start)} → ${formatDate(end)}`;
    }

    function saveData(data) {
        localStorage.setItem('weeklyRoster_v2', JSON.stringify(data));
    }

    function render() {
        let raw = localStorage.getItem('weeklyRoster_v2');
        if (!raw) {
            raw = JSON.stringify({ weekStart: formatDate(new Date()), schedule: {} });
        }
        const data = JSON.parse(raw);
        weekRangeEl.textContent = `Week: ${computeWeekRange(data.weekStart)}`;
        if (data.title) titleText.textContent = data.title;
        if (data.logoDataUrl) {
            logoImg.src = data.logoDataUrl;
            logoImg.classList.remove('hidden');
        } else {
            fetch('assets/img/logo.png', { cache: 'no-cache' })
                .then(resp => {
                    if (!resp.ok) return null;
                    return resp.blob();
                })
                .then(blob => {
                    if (!blob) return;
                    const r = new FileReader();
                    r.onload = function(ev) {
                        logoImg.src = ev.target.result;
                        logoImg.classList.remove('hidden');
                    };
                    r.readAsDataURL(blob);
                })
                .catch(err => console.error('Logo fetch error:', err));
        }
        rosterBody.innerHTML = '';

        if (data.schedule) {
            days.forEach(d => {
                const rowData = data.schedule[d] || { day: [], night10_2: [], night2_6: [] };
                const tr = document.createElement('tr');
                const dayLabel = dayLabels[d] || 'N/A';
                const dayShift = rowData.day.length > 0 ? rowData.day.join(', ') : 'N/A';
                const night10_2 = rowData.night10_2.length > 0 ? rowData.night10_2.join(', ') : 'N/A';
                const night2_6 = rowData.night2_6.length > 0 ? rowData.night2_6.join(', ') : 'N/A';
                tr.innerHTML = `
                    <td>${dayLabel}</td>
                    <td>${dayShift}</td>
                    <td>${night10_2}</td>
                    <td>${night2_6}</td>
                `;
                rosterBody.appendChild(tr);
            });
        } else {
            const tr = document.createElement('tr');
            tr.innerHTML = '<td colspan="4">No data available</td>';
            rosterBody.appendChild(tr);
        }
    }

    function getDayKey(label) {
        for (const [key, value] of Object.entries(dayLabels)) {
            if (value === label) return key;
        }
        return null;
    }

    function addData() {
        let raw = localStorage.getItem('weeklyRoster_v2');
        if (!raw) {
            raw = JSON.stringify({ weekStart: formatDate(new Date()), schedule: {} });
        }
        const data = JSON.parse(raw);
        const dayLabel = daySelect.value;
        const day = getDayKey(dayLabel); // Fix: convert label to key
        const dayShift = dayShiftInput.value.trim();
        const night10_2 = night10_2Input.value.trim();
        const night2_6 = night2_6Input.value.trim();

        if (day && (dayShift || night10_2 || night2_6)) {
            if (!data.schedule[day]) {
                data.schedule[day] = { day: [], night10_2: [], night2_6: [] };
            }
            if (dayShift) data.schedule[day].day.push(dayShift);
            if (night10_2) data.schedule[day].night10_2.push(night10_2);
            if (night2_6) data.schedule[day].night2_6.push(night2_6);
            saveData(data);
            render();
            // Clear inputs
            dayShiftInput.value = '';
            night10_2Input.value = '';
            night2_6Input.value = '';
        }
    }

    async function downloadPdf() {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const mainContent = document.querySelector('.main-content'); // Only main content

        // Capture only the main-content area
        const canvas = await html2canvas(mainContent, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        // Fit image to PDF width
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pageWidth - 20;
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth, pdfHeight);

        pdf.save('Weekly_Shift_Roster.pdf');
    }

    addDataBtn.addEventListener('click', addData);
    downloadPdfBtn.addEventListener('click', () => downloadPdf());

    window.addEventListener('DOMContentLoaded', render);
})();