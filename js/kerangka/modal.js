/* =====================================================================
   Modal
   ===================================================================== */

function alertModal(title, body, onOk = null) {
    const modal = document.getElementById('custom-modal');

    document.getElementById('modal-title').innerText = title;

    document.getElementById('modal-body').innerText = body;

    const okBtn = document.getElementById('modal-ok');

    const cancelBtn = document.getElementById('modal-cancel');

    cancelBtn.classList.add('hidden');

    modal.classList.remove('hidden');

    okBtn.onclick = () => {
        modal.classList.add('hidden');

        if (onOk)
            onOk();
    };
}

function confirmModal(title, body, onConfirm) {
    const modal = document.getElementById('custom-modal');

    document.getElementById('modal-title').innerText = title;

    document.getElementById('modal-body').innerText = body;

    const okBtn = document.getElementById('modal-ok');

    const cancelBtn = document.getElementById('modal-cancel');

    cancelBtn.classList.remove('hidden');

    modal.classList.remove('hidden');

    cancelBtn.onclick = () => {
        modal.classList.add('hidden');
    };

    okBtn.onclick = () => {
        modal.classList.add('hidden');
        onConfirm();
    };
}
