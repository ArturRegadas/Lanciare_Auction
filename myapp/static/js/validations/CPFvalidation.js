
const form = document.getElementById("signUpForm");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const dataObj = Object.fromEntries(formData.entries());

  if (cpfInput.value.replace(/\D/g, "").length !== 11) {
    alert("Invalid CPF!");
    return;
  }
  if (rgInput.value.replace(/\D/g, "").length < 8) {
    alert("Invalid RG!");
    return;
  }
  if (telefoneInput.value.replace(/\D/g, "").length < 10) {
    alert("Invalid phone!");
    return;
  }
  if (cepInput.value.replace(/\D/g, "").length !== 8) {
    alert("Invalid ZIP code!");
    return;
  }

  console.log("Registered data:", dataObj);
  alert("Registration completed successfully!");
  form.reset();
});
