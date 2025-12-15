// =========================================
// 1. DOM Elements Selection
// =========================================
const contactNameInput = document.getElementById('contactName');
const contactPhoneInput = document.getElementById('contactPhone');
const contactEmailInput = document.getElementById('contactEmail');
const contactAddressInput = document.getElementById('contactAddress');
const contactGroupInput = document.getElementById('contactGroup');
const contactNotesInput = document.getElementById('contactNotes');
const contactFavoriteInput = document.getElementById('contactFavorite');
const contactEmergencyInput = document.getElementById('contactEmergency');

const saveBtn = document.getElementById('saveBtn');
const searchInput = document.getElementById('searchInput');

const contactsContainer = document.getElementById('contactsContainer');
const favListContainer = document.getElementById('favList');
const emgListContainer = document.getElementById('emgList');

const totalCountElement = document.getElementById('totalCount');
const favCountElement = document.getElementById('favCount');
const emgCountElement = document.getElementById('emgCount');

// =========================================
// 2. Global Variables
// =========================================
let contactList = [];
let currentIndex = 0;

// =========================================
// 3. Initialization (On Load)
// =========================================
if (localStorage.getItem('contacts') !== null) {
    contactList = JSON.parse(localStorage.getItem('contacts'));
    displayContacts(contactList);
    updateStats();
    renderSidebarLists();
}

// =========================================
// 4. Main Operations (Add & Update)
// =========================================
function addContact() {
    // Validate inputs before processing
    if (!validateInputs()) return;

    const contact = {
        name: contactNameInput.value,
        phone: contactPhoneInput.value,
        email: contactEmailInput.value,
        address: contactAddressInput.value,
        group: contactGroupInput.value,
        notes: contactNotesInput.value,
        isFavorite: contactFavoriteInput.checked,
        isEmergency: contactEmergencyInput.checked
    };

    if (saveBtn.innerHTML.includes('Update')) {
        // --- Update Mode ---
        contactList[currentIndex] = contact;
        saveBtn.innerHTML = 'Save Contact'; // Reset button text

        // Hide Modal
        const modalEl = document.getElementById('contactModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        Swal.fire({ icon: 'success', title: 'Updated!', timer: 1000, showConfirmButton: false });
    } else {
        // --- Add Mode ---
        contactList.push(contact);

        // Hide Modal
        const modalEl = document.getElementById('contactModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        Swal.fire({ icon: 'success', title: 'Saved!', timer: 1000, showConfirmButton: false });
    }

    // Update System
    updateLocalStorage();
    displayContacts(contactList);
    updateStats();
    renderSidebarLists();
    clearForm();
}

// =========================================
// 5. Display Functions 
// =========================================
function displayContacts(arr) {
    let cartona = '';

    if (arr.length === 0) {
        cartona = `<div class="col-12 text-center text-muted py-5">No contacts found.</div>`;
    } else {
        for (let i = 0; i < arr.length; i++) {

            // A. Prepare Initials
            const nameParts = arr[i].name.trim().split(' ');
            let initials = nameParts[0].charAt(0).toUpperCase();

            if (nameParts.length > 1) {
                initials += nameParts[1].charAt(0).toUpperCase();
            } else if (arr[i].name.length > 1) {
                initials += arr[i].name.charAt(1).toUpperCase();
            }

            // B. Avatar Badges 
            let avatarBadges = '';
            if (arr[i].isFavorite) {
                avatarBadges += `<div class="badge-icon badge-top"><i class="fas fa-star"></i></div>`;
            }
            if (arr[i].isEmergency) {
                avatarBadges += `<div class="badge-icon badge-bottom"><i class="fas fa-heart-pulse"></i></div>`;
            }

            // C. Tags 
            let tagsHTML = '';
            if (arr[i].group) {
                let groupClass = 'tag-other';
                if (arr[i].group === 'Family') groupClass = 'tag-family';
                if (arr[i].group === 'Friends') groupClass = 'tag-friends';
                if (arr[i].group === 'Work') groupClass = 'tag-work';
                tagsHTML += `<span class="tag-badge ${groupClass} me-2">${arr[i].group}</span>`;
            }
            if (arr[i].isEmergency) {
                tagsHTML += `<span class="tag-emergency-text"><i class="fas fa-heart-pulse"></i> Emergency</span>`;
            }

            // D. Button States
            let favBtnClass = arr[i].isFavorite ? 'btn-fav-active' : '';
            let favIconClass = arr[i].isFavorite ? 'fas fa-star' : 'far fa-star';

            let emerBtnClass = arr[i].isEmergency ? 'btn-emer-active' : '';
            let emerIconClass = arr[i].isEmergency ? 'fas fa-heart-pulse' : 'far fa-heart';

            // E. Build HTML Card
            cartona += `
            <div class="col-md-6">
                <div class="contact-card bg-white p-4 h-100 d-flex flex-column">
                    
                    <div class="d-flex align-items-center gap-3 mb-4">
                        <div class="avatar-container flex-shrink-0">
                            <div class="avatar-box text-white d-flex align-items-center justify-content-center fw-bold" 
                                 style="background-color: #00B87C;"> 
                                ${initials}
                            </div>
                            ${avatarBadges}
                        </div>
                        
                        <div class="flex-grow-1 overflow-hidden">
                            <h5 class="fw-bold mb-1 text-dark text-truncate">${arr[i].name}</h5>
                            <div class="d-flex align-items-center gap-2 text-secondary small py-1 rounded d-inline-flex">
                                <i class="fas fa-phone text-primary btn-action-sm bg-primary-subtle"></i> ${arr[i].phone}
                            </div>
                        </div>
                    </div>
                    
                    <div class="mb-3">
                        <div class="info-row">
                            <i class="fas fa-envelope info-icon btn-action-sm bg-email" style="color: #9333EA;"></i>
                            <a href="mailto:${arr[i].email}" class="text-truncate text-secondary small action-link text-decoration-none">
                                ${arr[i].email}
                            </a>
                        </div>

                        ${arr[i].address ? `
                        <div class="info-row">
                            <i class="fas fa-map-marker-alt info-icon btn-action-sm bg-green" style="color: #00B87C;"></i>
                            <span class="text-truncate text-secondary small ">${arr[i].address}</span>
                        </div>` : ''}
                    </div>

                    <div class="mb-3 tags-container">
                        ${tagsHTML}
                    </div>

                    <div class="card-actions d-flex justify-content-between align-items-center mt-auto">
                        <div class="d-flex gap-2">
                            <a href="tel:${arr[i].phone}" class="btn-action-main bg-green text-decoration-none"><i class="fas fa-phone"></i></a>
                            <a href="mailto:${arr[i].email}" class="btn-action-main bg-email text-decoration-none"><i class="fas fa-envelope"></i></a>
                        </div>
                        <div class="d-flex gap-2">
                            <button onclick="toggleFavorite(${i})" class="btn-action-sub ${favBtnClass}">
                                <i class="${favIconClass}"></i>
                            </button>
                            <button onclick="toggleEmergency(${i})" class="btn-action-sub ${emerBtnClass}">
                                <i class="${emerIconClass}"></i>
                            </button>
                            <button onclick="setUpdate(${i})" class="btn-action-sub"><i class="fas fa-pen"></i></button>
                            <button onclick="deleteContact(${i})" class="btn-action-sub"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>

                </div>
            </div>
            `;
        }
    }
    contactsContainer.innerHTML = cartona;
}

// =========================================
// 6. Sidebar Rendering 
// =========================================
function renderSidebarLists() {
    // --- Favorites List ---
    const favContacts = contactList.filter(c => c.isFavorite);
    if (favContacts.length > 0) {
        let html = '<div class="d-flex flex-column gap-2 p-3">';
        favContacts.forEach(c => {
            html += `
                <div class="fav-card sidebar-item sidebar-item-fav d-flex align-items-center justify-content-between p-2 rounded-3">
                    <div class="d-flex align-items-center gap-3 overflow-hidden">
                        <div class="rounded-3 bg-warning text-white d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:bold;">${c.name.charAt(0).toUpperCase()}</div>
                        <div class="overflow-hidden">
                            <p class="mb-0 fw-bold text-dark text-truncate" style="font-size:0.9rem">${c.name}</p>
                            <p class="mb-0 text-muted" style="font-size:0.75rem">${c.phone}</p>
                        </div>
                    </div>
                    <a href="tel:${c.phone}" class="phone-btn btn btn-sm btn-white border-0 bg-success-subtle text-success rounded-2" style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;"><i class="fas fa-phone" style="font-size:12px"></i></a>
                </div>`;
        });
        html += '</div>';
        favListContainer.innerHTML = html;
    } else {
        favListContainer.innerHTML = `<p class="text-muted small mb-0 text-center p-5">No favorites yet</p>`;
    }

    // --- Emergency List ---
    const emgContacts = contactList.filter(c => c.isEmergency);
    if (emgContacts.length > 0) {
        let html = '<div class="d-flex flex-column gap-2 p-3">';
        emgContacts.forEach(c => {
            html += `
                <div class="emer-card sidebar-item sidebar-item-emer d-flex align-items-center justify-content-between p-2 rounded-3">
                    <div class="d-flex align-items-center gap-3 overflow-hidden">
                        <div class="rounded-3 bg-danger text-white d-flex align-items-center justify-content-center flex-shrink-0" style="width:36px;height:36px;font-weight:bold;">${c.name.charAt(0).toUpperCase()}</div>
                        <div class="overflow-hidden">
                            <p class="mb-0 fw-bold text-dark text-truncate" style="font-size:0.9rem">${c.name}</p>
                            <a href="tel:${c.phone}" class="mb-0 text-danger fw-bold extra-small text-decoration-none" style="font-size:0.7rem">Call Now</a>
                        </div>
                    </div>
                    <a href="tel:${c.phone}" class="phone-btn btn btn-sm btn-white border-0 bg-danger-subtle text-danger rounded-2" style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;"><i class="fas fa-phone" style="font-size:12px"></i></a>
                </div>`;
        });
        html += '</div>';
        emgListContainer.innerHTML = html;
    } else {
        emgListContainer.innerHTML = `<p class="text-muted small mb-0 text-center p-5">No emergency contacts</p>`;
    }
}

// =========================================
// 7. Other Functions
// =========================================
function updateLocalStorage() {
    localStorage.setItem('contacts', JSON.stringify(contactList));
}

function clearForm() {
    contactNameInput.value = '';
    contactPhoneInput.value = '';
    contactEmailInput.value = '';
    contactAddressInput.value = '';
    contactGroupInput.value = '';
    contactNotesInput.value = '';
    contactFavoriteInput.checked = false;
    contactEmergencyInput.checked = false;
    saveBtn.innerHTML = 'Save Contact';
}

function updateStats() {
    totalCountElement.innerText = contactList.length;
    favCountElement.innerText = contactList.filter(c => c.isFavorite).length;
    emgCountElement.innerText = contactList.filter(c => c.isEmergency).length;
}

function toggleFavorite(index) {
    contactList[index].isFavorite = !contactList[index].isFavorite;
    updateLocalStorage();
    displayContacts(contactList);
    updateStats();
    renderSidebarLists();
}

function toggleEmergency(index) {
    contactList[index].isEmergency = !contactList[index].isEmergency;
    updateLocalStorage();
    displayContacts(contactList);
    updateStats();
    renderSidebarLists();
}

function deleteContact(index) {
    Swal.fire({
        title: 'Delete this contact?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Yes'
    }).then((r) => {
        if (r.isConfirmed) {
            contactList.splice(index, 1);
            updateLocalStorage();
            displayContacts(contactList);
            updateStats();
            renderSidebarLists();
            Swal.fire('Deleted!', '', 'success');
        }
    })
}

function setUpdate(index) {
    currentIndex = index;
    const c = contactList[index];
    contactNameInput.value = c.name;
    contactPhoneInput.value = c.phone;
    contactEmailInput.value = c.email;
    contactAddressInput.value = c.address;
    contactGroupInput.value = c.group;
    contactNotesInput.value = c.notes;
    contactFavoriteInput.checked = c.isFavorite;
    contactEmergencyInput.checked = c.isEmergency;

    // Show Modal
    const modal = new bootstrap.Modal(document.getElementById('contactModal'));
    modal.show();
    saveBtn.innerHTML = "Update Contact";
}

function searchContact() {
    const term = searchInput.value.toLowerCase();
    const filtered = contactList.filter(c =>
        c.name.toLowerCase().includes(term) ||
        c.phone.includes(term) ||
        c.email.toLowerCase().includes(term)
    );
    displayContacts(filtered);
}

// =========================================
// 8. Input Validation
// =========================================
function validateInputs() {
    const nameRegex = /^[a-zA-Z\s\u0600-\u06FF]{3,}$/;
    // Egyptian Phone Number Regex
    const phoneRegex = /^01[0125][0-9]{8}$/;

    if (!nameRegex.test(contactNameInput.value)) {
        Swal.fire('Invalid Name', 'Name must be at least 3 characters.', 'error');
        return false;
    }
    if (!phoneRegex.test(contactPhoneInput.value)) {
        Swal.fire('Invalid Phone', 'Enter a valid Egyptian number.', 'error');
        return false;
    }
    return true;
}


