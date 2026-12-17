const form = document.querySelector("#event-form");
const type = document.querySelector("#type");
const date = document.querySelector("#event-date");
const conditionalField = document.querySelector("#conditional-field");
const conditionalLabel = document.querySelector("#conditional-label");
const conditionalInput = document.querySelector("#conditional-input");
const message = document.querySelector("#message-area");

function getTomorrow() {
    const tomorrow = new Date();

    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

date.min = getTomorrow();

type.addEventListener("change", () => {
    conditionalInput.value = "";

    if (type.value === "student") {
        conditionalField.hidden = false;
        conditionalLabel.textContent = "Student I#";
        conditionalInput.required = true;
        conditionalInput.placeholder = "Enter 9 digits";
    } else if (type.value === "guest") {
        conditionalField.hidden = false;
        conditionalLabel.textContent = "Access Code";
        conditionalInput.required = true;
        conditionalInput.removeAttribute("pattern");
        conditionalInput.placeholder = "Enter EVENT131";
    } else {
        conditionalField.hidden = true;
        conditionalInput.required = false;
    }
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const errors = [];
    const firstName = document.querySelector("#first-name").value.trim();
    const lastName = document.querySelector("#last-name").value.trim();
    const email = document.querySelector("#email").value.trim();

    if (!firstName) {
        errors.push("First name is required.");
    }

    if (!lastName) {
        errors.push("Last name is required.");
    }

    if (!email) {
        errors.push("Email is required.");
    }

    if (!type.value) {
        errors.push("Please select a type.");
    }

    if (!date.value) {
        errors.push("Please select an event date.");
    } else if (date.value < date.min) {
        errors.push("The event date must be later than today.");
    }

    if (type.value === "student" &&
        !/^\d{9}$/.test(conditionalInput.value.trim())) {
        errors.push("Student I# must contain exactly 9 digits.");
    }

    if (type.value === "guest" &&
        conditionalInput.value.trim() !== "EVENT131") {
        errors.push("Access Code must be EVENT131.");
    }

    if (errors.length > 0) {
        message.textContent = errors.join("\n");
        return;
    }

    const formattedDate = new Date(
        `${date.value}T00:00:00`
    ).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    message.textContent =
        `${firstName} ${lastName}\n` +
        `${type.value === "student" ? "Student" : "Guest"}\n` +
        `${formattedDate}`;
});