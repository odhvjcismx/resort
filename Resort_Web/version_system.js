/* =====================================================================
   VERSION CONTROLLER (AUTO LATEST -> LOCK ON MANUAL EDIT)
   - เริ่มต้น: เป็นโหมดอัตโนมัติ อัปเลขเวอร์ชั่นขึ้นเรื่อยๆ ให้ใหม่เสมอ
   - เมื่อแตะ/ปรับเปลี่ยนเอง: ล็อกโหมด MANUAL ทันที หยุดอัปเดตอัตโนมัติ
   - หลังล็อกแล้ว: ต้องกดอัปเดต/เปลี่ยนเวอร์ชั่นเองเท่านั้น
   ===================================================================== */
function createCustomVersionSystem(prefix = "A", startNumber = 1, step = 1) {
  let currentNum = Number(startNumber) || 1;
  let customLabel = null; // เก็บค่ากรณีผู้ใช้พิมพ์กำหนดเวอร์ชั่นเอง เช่น "A1.041.7" หรือ "A2"
  let isAutoMode = true;   // เริ่มต้นให้ขยับเป็นเวอร์ชั่นใหม่เรื่อยๆ

  function formatCurrentVersion() {
    if (customLabel) return customLabel;
    return `${prefix}${currentNum}`;
  }

  // เรียกเมื่อสร้าง/เริ่มใหม่แบบให้ขยับเป็นเวอร์ชั่นใหม่เรื่อยๆ
  function nextAutoVersion() {
    if (!isAutoMode) {
      return {
        changed: false,
        mode: "MANUAL",
        version: formatCurrentVersion(),
        message: "ล็อกโหมดปรับเองแล้ว ไม่อัปเดตอัตโนมัติ — ต้องกดอัปเดตหรือเปลี่ยนเวอร์ชั่นเองครับ"
      };
    }

    currentNum += step;
    return {
      changed: true,
      mode: "AUTO",
      version: formatCurrentVersion()
    };
  }

  // เรียกเมื่อผู้ใช้ "เข้าไปปรับเปลี่ยนเวอร์ชั่นเอง" (เช่น เลือกเวอร์ชั่นเก่าลงหรือกำหนดเอง)
  function setManualVersion(versionInput) {
    const trimmed = String(versionInput || "").trim();
    if (!trimmed) {
      return { changed: false, mode: isAutoMode ? "AUTO" : "MANUAL", version: formatCurrentVersion() };
    }

    // ถ้าพิมพ์เป็นตัวเลขล้วน เช่น 3 ให้เติม prefix เป็น A3
    if (/^\d+(\.\d+)?$/.test(trimmed)) {
      customLabel = `${prefix}${trimmed}`;
    } else {
      customLabel = trimmed;
    }

    // หยุดอัปเดตอัตโนมัติทันทีเมื่อมีการปรับเอง
    isAutoMode = false;

    return {
      changed: true,
      mode: "MANUAL",
      version: formatCurrentVersion()
    };
  }

  // เรียกเมื่อผู้ใช้ "กดปุ่มอัปเดตเอง" หลังจากล็อกโหมดปรับเองไปแล้ว
  function manualBumpOrSet(newVersionInput = null) {
    isAutoMode = false;

    if (newVersionInput !== null && String(newVersionInput).trim() !== "") {
      return setManualVersion(newVersionInput);
    }

    // ถ้ามีเลขท้ายสุดใน customLabel เช่น A1.041.7 ให้ขยับเลขท้ายสุดขึ้น 1
    if (customLabel) {
      const match = customLabel.match(/^(.*?)(\d+)$/);
      if (match) {
        const nextTail = Number(match[2]) + step;
        customLabel = `${match[1]}${nextTail}`;
      } else {
        currentNum += step;
        customLabel = `${prefix}${currentNum}`;
      }
    } else {
      currentNum += step;
    }

    return {
      changed: true,
      mode: "MANUAL",
      version: formatCurrentVersion()
    };
  }

  // เผื่อต้องการเปิดให้กลับไปรันอัตโนมัติใหม่เหมือนเริ่มโลกใหม่
  function resetToAuto(newStartNum = null) {
    if (newStartNum !== null && !Number.isNaN(Number(newStartNum))) {
      currentNum = Number(newStartNum);
    }
    customLabel = null;
    isAutoMode = true;
    return {
      changed: true,
      mode: "AUTO",
      version: formatCurrentVersion()
    };
  }

  function getStatus() {
    return {
      version: formatCurrentVersion(),
      mode: isAutoMode ? "AUTO" : "MANUAL",
      autoUpdate: isAutoMode
    };
  }

  return Object.freeze({
    nextAutoVersion,
    setManualVersion,
    manualBumpOrSet,
    resetToAuto,
    getStatus
  });
}
