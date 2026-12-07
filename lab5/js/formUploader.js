class Track {
    constructor(title, artist, members, genre, releaseDate) {
        this.title = title;
        this.artist = artist;
        this.members = members;
        this.genre = genre;
        this.releaseDate = releaseDate;
    }

    printInfo() {
        console.log(`
Название: ${this.title}
Исполнитель: ${this.artist}
Участники: ${this.members}
Жанр: ${this.genre}
Дата релиза: ${this.releaseDate}
        `);
    }
}

const form = document.getElementById("upload-form");
const submitButton = form.querySelector('button[type="submit"]');
const uploadStatus = document.getElementById("upload-status");

const validationRules = [
    ["title", "input", field => field.value.trim() ? "" : "Введите название трека."],
    ["artist", "input", field => field.value.trim() ? "" : "Введите имя исполнителя."],
    ["release-date", "input", field => field.validity.badInput ? "Введите корректную дату." : ""],
    ["audio", "change", field => validateFile(field, /\.mp3$/i, "Выберите аудиофайл MP3.")],
    ["cover", "change", field => validateFile(field, /\.(jpe?g|png)$/i, "Выберите обложку в формате JPG, JPEG или PNG.")]
];

function validateFile(field, extension, message) {
    const file = field.files[0];
    return file && extension.test(file.name) ? "" : message;
}

function showError(field, error, message) {
    error.textContent = message;
    if (message) {
        field.setAttribute("aria-invalid", "true");
    } else {
        field.removeAttribute("aria-invalid");
    }
}

const validatedFields = validationRules.map(([id, eventName, getError]) => {
    const field = document.getElementById(id);
    const error = document.getElementById(`${id}-error`);
    field.addEventListener(eventName, () => showError(field, error, getError(field)));
    return { field, error, getError };
});

form.noValidate = true;

form.addEventListener("reset", function() {
    for (const { field, error } of validatedFields) {
        showError(field, error, "");
    }
    uploadStatus.textContent = "";
});

form.addEventListener("submit", async function(event) {
    event.preventDefault();
    if (submitButton.disabled) {
        return;
    }
    uploadStatus.textContent = "";

    let firstInvalidField;
    for (const { field, error, getError } of validatedFields) {
        const message = getError(field);
        showError(field, error, message);
        if (message && !firstInvalidField) {
            firstInvalidField = field;
        }
    }

    if (firstInvalidField) {
        firstInvalidField.focus();
        return;
    }

    const fields = new FormData(form);
    const track = new Track(
        fields.get("title").trim(),
        fields.get("artist").trim(),
        fields.get("members"),
        fields.get("genre"),
        fields.get("releaseDate")
    );

    const data = new FormData();
    data.append("track", JSON.stringify(track));
    data.append("audio", fields.get("audio"));
    data.append("cover", fields.get("cover"));

    submitButton.disabled = true;
    uploadStatus.textContent = "Отправка…";
    try {
        const response = await fetch(form.action, {
            method: form.method,
            body: data
        });
        if (!response.ok) {
            uploadStatus.textContent = `Сервер вернул ошибку ${response.status}.`;
            return;
        }
        track.printInfo();
        form.reset();
        uploadStatus.textContent = "Данные отправлены.";
    } catch {
        uploadStatus.textContent = "Не удалось отправить данные. Проверьте, что сервер запущен.";
    } finally {
        submitButton.disabled = false;
    }
});
