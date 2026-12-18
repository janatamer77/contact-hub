var inputContactName = document.getElementById("contactName");
var inputContactPhone = document.getElementById("contactPhone");
var inputContactEmail = document.getElementById("contactEmail");
var inputContactAddress = document.getElementById("contactAddress");
var inputContactGroup = document.getElementById("contactGroup");
var inputContactNotes = document.getElementById("contactNotes");
var inputContactFavorite = document.getElementById("contactFavorite");
var inputContactEmergency = document.getElementById("contactEmergency");
var inputAvatarPath = document.getElementById("avatarPath");
var inputAvatarInput = document.getElementById("avatarInput");

var inputSearch = document.getElementById("searchInput");
var contactModal = document.getElementById("contactModal");
var contactForm = document.getElementById("contactForm");
var modalTitle = document.getElementById("modalTitle");

var contactList = [];
// *
var updatedIndex = 0;

var avatarColors = [
  "#7c3aed",
  "#ea580c",
  "#6366f1",
  "#0d9488",
  "#db2777",
  "#2563eb",
];

// * Local Storage
if (localStorage.getItem("contactList") !== null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
}

displayData(contactList);
updateStats();

// * All Regex
var allRegex = {
  regexName: /^[A-Za-z\u0600-\u06FF\s.]{2,50}$/,
  regexPhone: /^(010|011|012|015)[0-9]{8}$/,
  regexEmail: /^$|^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
};

// * check if contact inputs are valid
function isContactInputsValid(regex, contactInput) {
  if (regex.test(contactInput.value.trim())) {
    contactInput.classList.remove("is-invalid");
    contactInput.classList.add("is-valid");
    if (contactInput.nextElementSibling) {
      contactInput.nextElementSibling.classList.replace("d-block", "d-none");
    }
    return true;
  } else {
    contactInput.classList.add("is-invalid");
    contactInput.classList.remove("is-valid");
    if (contactInput.nextElementSibling) {
      contactInput.nextElementSibling.classList.replace("d-none", "d-block");
    }
    return false;
  }
}

// * Avatar Function
function getAvatar(name) {
  var parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// * Check for duplicate phone numbers
function checkDuplicatePhone(phone, currentIndex) {
  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].phone === phone && i !== currentIndex) {
      return contactList[i];
    }
  }

  return null;
}

// * Add Contact Function
function addContact() {
  if (
    isContactInputsValid(allRegex.regexName, inputContactName) &&
    isContactInputsValid(allRegex.regexPhone, inputContactPhone) &&
    isContactInputsValid(allRegex.regexEmail, inputContactEmail)
  ) {
    var colorIndex = contactList.length % avatarColors.length;

    var duplicateContact = checkDuplicatePhone(
      inputContactPhone.value.trim(),
      -1,
    );

    if (duplicateContact !== null) {
      Swal.fire({
        icon: "error",
        title: "Duplicate Phone Number",
        text: `A contact with this phone number already exists: ${duplicateContact.name}`,
      });

      return;
    }
    var contact = {
      name: inputContactName.value.trim(),
      phone: inputContactPhone.value.trim(),
      email: inputContactEmail.value.trim(),
      address: inputContactAddress.value.trim(),
      group: inputContactGroup.value,
      notes: inputContactNotes.value.trim(),
      favorite: inputContactFavorite.checked,
      emergency: inputContactEmergency.checked,
      avatar: inputAvatarPath.value || "",
      color: avatarColors[colorIndex],
    };

    contactList.push(contact);
    localStorage.setItem("contactList", JSON.stringify(contactList));
    displayData(contactList);
    updateStats();
    clearInput();
    closeModal();

    Swal.fire({
      title: "Good job!",
      text: "The contact has been added successfully",
      timer: 2000,
      timerProgressBar: true,
      showCloseButton: true,
      showConfirmButton: false,
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Something went wrong!",
    });
  }
}

//* clear input fields
function clearInput() {
  inputContactName.value = "";
  inputContactPhone.value = "";
  inputContactEmail.value = "";
  inputContactAddress.value = "";
  inputContactGroup.value = "";
  inputContactNotes.value = "";
  inputContactFavorite.checked = false;
  inputContactEmergency.checked = false;
  inputAvatarPath.value = "";
  inputAvatarInput.value = "";
  document.getElementById("avatarPreview").innerHTML =
    `<i class="fa-solid fa-user"></i>`;

  var validatedInputs = [
    inputContactName,
    inputContactPhone,
    inputContactEmail,
  ];
  for (var i = 0; i < validatedInputs.length; i++) {
    validatedInputs[i].classList.remove("is-valid");
    validatedInputs[i].classList.remove("is-invalid");
    if (validatedInputs[i].nextElementSibling) {
      validatedInputs[i].nextElementSibling.classList.remove("d-block");
      validatedInputs[i].nextElementSibling.classList.add("d-none");
    }
  }
}

// * Avatar
function displayAvatar(contact, className) {
  if (contact.avatar) {
    return `<div class="${className}"><img src="${contact.avatar}" alt="${contact.name}" /></div>`;
  }
  var bg = contact.color || "#7c3aed";
  return `<div class="${className}" style="background-color: ${bg};">${getAvatar(contact.name)}</div>`;
}

// * Display Data
function displayData(contacts) {
  var rowData = document.getElementById("rowData");
  document.getElementById("contactsSubtitle").textContent =
    "Manage and organize your " + contactList.length + " contacts";

  if (contacts.length === 0) {
    rowData.innerHTML = `
      <div class="col-12 text-center py-5 mx-auto">
        <div class="mb-3">
          <i class="fa-solid fa-address-book text-secondary opacity-50 fs-1"></i>
        </div>
        <h3 class="h5 fw-bold text-secondary mb-2">No Contacts Found</h3>
        <p class="text-secondary small mb-0">
          Click "+ Add Contact" to add a new contact.
        </p>
      </div>`;
    SideCards();
    return;
  }

  var cartona = "";
  for (var i = 0; i < contacts.length; i++) {
    // * For Searsh
    var realIndex =
      contacts.length < contactList.length ? contacts[i].oldIndex : i;
    var item = contacts[i];

    cartona += `
      <div class="col">
        <div class="contact-card h-100 d-flex flex-column justify-content-between">
          <div class="contact-body">
            <div class="d-flex align-items-start gap-3">
              <div class="avatar-square-wrap position-relative">
                ${displayAvatar(item, "avatar-square")}
                ${
                  item.favorite
                    ? `<span class="badge-star position-absolute rounded-circle text-white d-flex align-items-center justify-content-center"><i class="fa-solid fa-star"></i></span>`
                    : ""
                }
                ${
                  item.emergency
                    ? `<span class="badge-heart position-absolute rounded-circle text-white d-flex align-items-center justify-content-center"><i class="fa-solid fa-heart-pulse"></i></span>`
                    : ""
                }
              </div>

              <div class="min-w-0 flex-grow-1">
                <h3 class="contact-name text-truncate mb-0">${item.name}</h3>
                <div class="contact-phone-row">
                  <span class="phone-icon d-inline-flex align-items-center justify-content-center"><i class="fa-solid fa-phone"></i></span>
                  <span>${item.phone}</span>
                </div>
              </div>
            </div>

            ${
              item.email
                ? `<div class="contact-info text-truncate">
                    <i class="fa-solid fa-envelope ico-mail p-3 rounded-3 d-flex justify-content-center align-items-center"></i>
                    <span class="text-truncate">${item.email}</span>
                  </div>`
                : ""
            }

            ${
              item.address
                ? `<div class="contact-info text-truncate">
                    <i class="fa-solid fa-location-dot ico-loc p-3 rounded-3 d-flex justify-content-center align-items-center"></i>
                    <span class="text-truncate">${item.address}</span>
                  </div>`
                : ""
            }

            <div class="contact-tags d-flex flex-wrap">
              ${item.group ? `<span class="tag-group">${item.group}</span>` : ""}
              ${
                item.emergency
                  ? `<span class="tag-emergency d-inline-flex align-items-center"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>`
                  : ""
              }
            </div>
          </div>

          <div class="contact-footer d-flex align-items-center justify-content-between">
            <div class="footer-left">
              <a href="tel:${item.phone}" class="action-btn border-0 d-inline-flex align-items-center justify-content-center text-decoration-none btn-call-soft" title="Call">
                <i class="fa-solid fa-phone"></i>
              </a>
              ${
                item.email
                  ? `<a href="mailto:${item.email}" class="action-btn border-0 d-inline-flex align-items-center justify-content-center text-decoration-none btn-mail-soft" title="Email">
                      <i class="fa-solid fa-envelope"></i>
                    </a>`
                  : ""
              }
            </div>

            <div class="footer-right d-flex align-items-center gap-1">
              <button
                type="button"
                onclick="displayFavorite(${realIndex})"
                class="mini-icon-btn mini-icon-star d-inline-flex align-items-center justify-content-center border-0 ${item.favorite ? "active-star" : ""}"
                title="Favorite"
              >
                <i class="${item.favorite ? "fa-solid" : "fa-regular"} fa-star"></i>
              </button>

              <button
                type="button"
                onclick="displayEmergency(${realIndex})"
                class="mini-icon-btn mini-icon-heart d-inline-flex align-items-center justify-content-center border-0 ${item.emergency ? "active-heart" : ""}"
                title="Emergency"
              >
                <i class="${item.emergency ? "fa-solid fa-heart-pulse" : "fa-regular"} fa-heart"></i>
              </button>

              <button
                type="button"
                onclick="setDataToInputs(${realIndex})"
                class="mini-icon-btn mini-icon-pen d-inline-flex align-items-center justify-content-center border-0"
                title="Edit"
              >
                <i class="fa-solid fa-pen"></i>
              </button>

              <button
                type="button"
                onclick="deleteContact(${realIndex})"
                class="mini-icon-btn mini-icon-trash d-inline-flex align-items-center justify-content-center border-0"
                title="Delete"
              >
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>`;
  }

  rowData.innerHTML = cartona;
  SideCards();
}

// * Favorite and Emergency Lists
function SideCards() {
  var favCard = document.getElementById("favoritesList");
  var emerCard = document.getElementById("emergencyList");
  var favHtml = "";
  var emerHtml = "";

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].favorite) {
      favHtml += `
        <div class="d-flex align-items-center gap-2 min-w-0 quick-row quick-row-green justify-content-between">
          <div class="d-flex align-items-center gap-2 min-w-0">
            ${displayAvatar(contactList[i], "quick-avatar")}
            <div class="min-w-0">
              <p class="quick-name text-truncate mb-0">${contactList[i].name}</p>
              <p class="quick-phone text-truncate mb-0">${contactList[i].phone}</p>
            </div>
          </div>
          <a href="tel:${contactList[i].phone}" class="quick-call d-inline-flex justify-content-center align-items-center text-decoration-none">
            <i class="fa-solid fa-phone"></i>
          </a>
        </div>`;
    }

    if (contactList[i].emergency) {
      emerHtml += `
        <div class="d-flex align-items-center gap-2 min-w-0 quick-row quick-row-rose justify-content-between">
          <div class="d-flex align-items-center gap-2 min-w-0">
            ${displayAvatar(contactList[i], "quick-avatar")}
            <div class="min-w-0">
              <p class="quick-name text-truncate mb-0">${contactList[i].name}</p>
              <p class="quick-phone text-truncate mb-0">${contactList[i].phone}</p>
            </div>
          </div>
          <a href="tel:${contactList[i].phone}" class="quick-call quick-call-rose d-inline-flex justify-content-center align-items-center text-decoration-none">
            <i class="fa-solid fa-phone"></i>
          </a>
        </div>`;
    }
  }

  var emptyText = `<p class="text-secondary small text-center my-2 mb-0">No contacts yet</p>`;
  favCard.innerHTML = favHtml || emptyText;
  emerCard.innerHTML = emerHtml || emptyText;
}

// * Update Stats
function updateStats() {
  var favCount = 0;
  var emerCount = 0;

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].favorite) favCount++;
    if (contactList[i].emergency) emerCount++;
  }

  document.getElementById("totalCount").textContent = contactList.length;
  document.getElementById("favoritesCount").textContent = favCount;
  document.getElementById("emergencyCount").textContent = emerCount;
}

//* Add to Favorite
function displayFavorite(index) {
  contactList[index].favorite = !contactList[index].favorite;
  localStorage.setItem("contactList", JSON.stringify(contactList));
  displayData(contactList);
  updateStats();
}

//* Add to Emergency
function displayEmergency(index) {
  contactList[index].emergency = !contactList[index].emergency;
  localStorage.setItem("contactList", JSON.stringify(contactList));
  displayData(contactList);
  updateStats();
}

//* Delete Contact
function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);
      localStorage.setItem("contactList", JSON.stringify(contactList));
      displayData(contactList);
      updateStats();

      Swal.fire({
        title: "Deleted!",
        text: "Your contact has been deleted.",
        icon: "success",
      });
    }
  });
}

//* Searsh Contact
function search() {
  var searchValue = inputSearch.value.trim().toLowerCase();
  var filtered = [];

  for (var i = 0; i < contactList.length; i++) {
    if (
      contactList[i].name.toLowerCase().includes(searchValue) ||
      contactList[i].phone.toLowerCase().includes(searchValue) ||
      contactList[i].email.toLowerCase().includes(searchValue)
    ) {
      contactList[i].oldIndex = i;
      filtered.push(contactList[i]);
    }
  }

  displayData(filtered);
}

//* Update Contact
function setDataToInputs(index) {
  updatedIndex = index;

  inputContactName.value = contactList[index].name;
  inputContactPhone.value = contactList[index].phone;
  inputContactEmail.value = contactList[index].email;
  inputContactAddress.value = contactList[index].address;
  inputContactGroup.value = contactList[index].group;
  inputContactNotes.value = contactList[index].notes;
  inputContactFavorite.checked = contactList[index].favorite;
  inputContactEmergency.checked = contactList[index].emergency;
  inputAvatarPath.value = contactList[index].avatar;

  if (contactList[index].avatar) {
    document.getElementById("avatarPreview").innerHTML =
      `<img src="${contactList[index].avatar}" alt="Preview" />`;
  } else {
    document.getElementById("avatarPreview").innerHTML = displayAvatar(
      contactList[index].name,
    );
  }

  modalTitle.textContent = "Update Contact";
  openModal();
}

function updateContact() {
  if (
    isContactInputsValid(allRegex.regexName, inputContactName) &&
    isContactInputsValid(allRegex.regexPhone, inputContactPhone) &&
    isContactInputsValid(allRegex.regexEmail, inputContactEmail)
  ) {
    var duplicateContact = checkDuplicatePhone(
      inputContactPhone.value.trim(),
      updatedIndex,
    );

    if (duplicateContact !== null) {
      Swal.fire({
        icon: "error",
        title: "Duplicate Phone Number",
        text: `A contact with this phone number already exists: ${duplicateContact.name}`,
      });

      return;
    }
    contactList[updatedIndex].name = inputContactName.value.trim();
    contactList[updatedIndex].phone = inputContactPhone.value.trim();
    contactList[updatedIndex].email = inputContactEmail.value.trim();
    contactList[updatedIndex].address = inputContactAddress.value.trim();
    contactList[updatedIndex].group = inputContactGroup.value;
    contactList[updatedIndex].notes = inputContactNotes.value.trim();
    contactList[updatedIndex].favorite = inputContactFavorite.checked;
    contactList[updatedIndex].emergency = inputContactEmergency.checked;
    contactList[updatedIndex].avatar = inputAvatarPath.value;

    localStorage.setItem("contactList", JSON.stringify(contactList));
    displayData(contactList);
    updateStats();
    clearInput();
    closeModal();

    Swal.fire({
      title: "Good job!",
      text: "The contact has been updated successfully",
      timer: 2000,
      timerProgressBar: true,
      showCloseButton: true,
      showConfirmButton: false,
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Something went wrong!",
    });
  }
}

//* Open Form
function openModal() {
  contactModal.classList.remove("d-none");
}

//* Close Form
function closeModal() {
  contactModal.classList.add("d-none");
  modalTitle.textContent = "Add New Contact";
  clearInput();
}

// * Events
document.getElementById("addContactBtn").addEventListener("click", function () {
  clearInput();
  modalTitle.textContent = "Add New Contact";
  openModal();
});

document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeModal);
document.getElementById("modalBackdrop").addEventListener("click", closeModal);

contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
  if (modalTitle.textContent === "Update Contact") {
    updateContact();
  } else {
    addContact();
  }
});

inputSearch.addEventListener("input", search);

inputAvatarInput.addEventListener("change", function () {
  if (this.files && this.files[0]) {
    var reader = new FileReader();
    reader.onload = function (e) {
      inputAvatarPath.value = e.target.result;
      document.getElementById("avatarPreview").innerHTML =
        `<img src="${e.target.result}" alt="Preview" />`;
    };
    reader.readAsDataURL(this.files[0]);
  }
});
