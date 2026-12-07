const tracksBody = document.getElementById("popular-tracks");
const tracksStatus = document.getElementById("tracks-status");
const refreshInterval = 5 * 60 * 1000;

async function loadTracks() {
    try {
        const response = await fetch("http://127.0.0.1:8000/popular-tracks", {
            cache: "no-store",
            signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) {
            throw new Error(`Сервер вернул ошибку ${response.status}.`);
        }

        const data = await response.json();
        if (!Array.isArray(data.tracks)) {
            throw new Error("В ответе сервера нет списка треков.");
        }

        const rows = data.tracks.map((track, index) => {
            const row = document.createElement("tr");
            const cells = [
                [index + 1, "tracks-panel__number"],
                [track.title, "tracks-panel__track"],
                [track.listens, "tracks-panel__listen"],
                [track.duration, "tracks-panel__time"]
            ];

            for (const [value, className] of cells) {
                const cell = row.insertCell();
                cell.className = className;
                cell.textContent = value;
            }
            return row;
        });

        tracksBody.replaceChildren(...rows);
        tracksStatus.textContent = rows.length ? "" : "Пока нет треков.";
    } catch (error) {
        tracksStatus.textContent = "Не удалось загрузить треки. Повторим через 5 минут.";
        console.error(error);
    }
}

loadTracks();
setInterval(loadTracks, refreshInterval);
