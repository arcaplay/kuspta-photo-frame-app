document.addEventListener('DOMContentLoaded', () => {
    // --- 1. ดึงองค์ประกอบ HTML (เหมือนเดิม) ---
    const imageLoader = document.getElementById('imageLoader');
    const dropArea = document.getElementById('drop-area');
    const imagePreviewContainer = document.getElementById('image-preview');
    const imagePreviewImg = imagePreviewContainer.querySelector('img');
    const uploadStatus = document.getElementById('upload-status');

    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    const downloadButton = document.getElementById('downloadButton');
    const frameOptions = document.querySelectorAll('.frame-option');
    const selectedFrameNameDisplay = document.getElementById('selectedFrameName');
    const loadingOverlay = document.getElementById('loading-overlay');
    const toastContainer = document.getElementById('toast-container');

    // --- 2. ตัวแปร (เหมือนเดิม) ---
    let userImage = new Image();
    let frameImage = new Image();
    let selectedFrameSrc = '';
    let isImageUploaded = false;
    let isFrameSelected = false;

    // --- 3. ฟังก์ชัน Loading (เหมือนเดิม) ---
    function showLoading() {
        loadingOverlay.classList.remove('hidden');
        downloadButton.setAttribute('disabled', 'true');
        downloadButton.classList.add('opacity-50', 'cursor-not-allowed');
    }

    function hideLoading() {
        loadingOverlay.classList.add('hidden');
    }

    // --- 4. ฟังก์ชัน Toast (เหมือนเดิม) ---
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.classList.add('toast');
        if (type === 'success') toast.style.backgroundColor = '#10B981';
        if (type === 'error') toast.style.backgroundColor = '#EF4444';
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            toast.addEventListener('transitionend', () => toast.remove());
        }, 3000);
    }

    // --- 5. จัดการอัปโหลดรูป (เหมือนเดิม) ---
    function handleImageFile(file) {
        if (!file || !file.type.startsWith('image/')) {
            uploadStatus.textContent = 'กรุณาอัปโหลดไฟล์รูปภาพที่ถูกต้อง (JPG, PNG, GIF)';
            uploadStatus.classList.remove('hidden');
            return;
        }
        uploadStatus.classList.add('hidden');
        showLoading();
        const reader = new FileReader();
        reader.onload = (event) => {
            userImage.onload = () => {
                isImageUploaded = true;
                imagePreviewImg.src = event.target.result;
                imagePreviewContainer.classList.remove('hidden');
                if (isFrameSelected) {
                    applyFrame();
                } else {
                    hideLoading();
                    showToast('เลือกกรอบที่ต้องการเพื่อดูผลลัพธ์', 'info');
                }
            };
            userImage.onerror = () => {
                hideLoading();
                uploadStatus.textContent = 'ไม่สามารถโหลดรูปภาพได้ กรุณาลองใหม่อีกครั้ง';
                uploadStatus.classList.remove('hidden');
                showToast('เกิดข้อผิดพลาดในการโหลดรูปภาพ', 'error');
            };
            userImage.src = event.target.result;
        };
        reader.onerror = () => {
             hideLoading();
             uploadStatus.textContent = 'ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่อีกครั้ง';
             uploadStatus.classList.remove('hidden');
             showToast('เกิดข้อผิดพลาดในการอ่านไฟล์', 'error');
        };
        reader.readAsDataURL(file);
    }

    imageLoader.addEventListener('change', (e) => handleImageFile(e.target.files[0]));
    
    // --- 6. จัดการ Drag & Drop (เหมือนเดิม) ---
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });
    function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }
    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => dropArea.classList.add('border-blue-500', 'bg-blue-50'), false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => dropArea.classList.remove('border-blue-500', 'bg-blue-50'), false);
    });
    dropArea.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const file = dt.files[0];
        handleImageFile(file);
    }, false);

    // --- 7. จัดการเลือกกรอบ (เหมือนเดิม) ---
    frameOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            document.querySelector('.frame-option.selected')?.classList.remove('selected');
            e.target.classList.add('selected');
            const frameName = e.target.dataset.name;
            selectedFrameNameDisplay.textContent = frameName;
            selectedFrameSrc = e.target.dataset.frame;
            isFrameSelected = true;
            showLoading();
            frameImage.src = selectedFrameSrc;
            frameImage.onload = () => {
                if (isImageUploaded) {
                    applyFrame();
                } else {
                    hideLoading();
                    showToast('อัปโหลดรูปภาพของคุณก่อน', 'info');
                }
            };
            frameImage.onerror = () => {
                hideLoading();
                showToast('ไม่สามารถโหลดกรอบรูปได้ กรุณาลองใหม่อีกครั้ง', 'error');
            };
        });
    });

    // --- 8. ฟังก์ชันวาดภาพ (เหมือนเดิม) ---
    function applyFrame() {
        if (!isImageUploaded || !isFrameSelected) {
            hideLoading();
            return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const canvasAspectRatio = canvas.width / canvas.height;
        const imageAspectRatio = userImage.width / userImage.height;
        let drawWidth, drawHeight, x, y;
        if (imageAspectRatio > canvasAspectRatio) {
            drawHeight = canvas.height;
            drawWidth = canvas.height * imageAspectRatio;
            x = (canvas.width - drawWidth) / 2;
            y = 0;
        } else {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imageAspectRatio;
            x = 0;
            y = (canvas.height - drawHeight) / 2;
        }
        ctx.drawImage(userImage, x, y, drawWidth, drawHeight);
        ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
        hideLoading();
        enableDownload(); // เรียกใช้ฟังก์ชันเปิดปุ่มดาวน์โหลด
        showToast('รูปภาพของคุณพร้อมใช้งานแล้ว!', 'success');
    }

    // ==========================================================
    //  จุดที่แก้ไข: ปรับปรุงฟังก์ชันเปิดปุ่ม และเพิ่ม Event Listener
    // ==========================================================

    // --- 9. ฟังก์ชันเปิดปุ่มดาวน์โหลด ---
    // ทำให้ปุ่มพร้อมกด แต่ยังไม่สร้างไฟล์
    function enableDownload() {
        downloadButton.removeAttribute('disabled');
        downloadButton.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    
    // --- 10. เพิ่ม Event Listener สำหรับการคลิกปุ่มดาวน์โหลด ---
    downloadButton.addEventListener('click', (e) => {
        e.preventDefault(); // ป้องกันการทำงานปกติของลิงก์

        // ถ้าปุ่มยัง disabled อยู่ ให้หยุดทำงาน
        if (downloadButton.hasAttribute('disabled')) {
            return;
        }

        // สร้างลิงก์ชั่วคราวขึ้นมาในหน่วยความจำ
        const tempLink = document.createElement('a');
        
        // ตั้งค่าชื่อไฟล์ที่จะดาวน์โหลด
        tempLink.download = `framed-image-${Date.now()}.png`;
        
        // แปลงรูปใน canvas เป็นข้อมูลไฟล์ แล้วกำหนดให้เป็น URL ของลิงก์
        tempLink.href = canvas.toDataURL('image/png');
        
        // สั่งให้เบราว์เซอร์คลิกลิงก์ชั่วคราวนี้ (เป็นการเริ่มดาวน์โหลด)
        tempLink.click();
    });


    // --- 11. เริ่มต้น: ปิดการใช้งานปุ่มดาวน์โหลด ---
    downloadButton.setAttribute('disabled', 'true');
    downloadButton.classList.add('opacity-50', 'cursor-not-allowed');
});