// main.js

// وظائف عامة للصفحة الرئيسية (index.html)
function changeValue(inputId, delta) {
    const input = document.getElementById(inputId);
    if (input) {
        let value = parseInt(input.value) || 0;
        const min = parseInt(input.min) || 0;
        const max = parseInt(input.max) || Infinity;
        value = Math.max(min, Math.min(value + delta, max));
        input.value = value;
    }
}

function startProcess() {
    const fullScore = document.getElementById('fullScore').value;
    const numStudents = document.getElementById('numStudents').value;
    
    if (fullScore && numStudents) {
        localStorage.setItem('fullScore', fullScore);
        localStorage.setItem('numStudents', numStudents);
        window.location.href = 'names.html';
    } else {
        alert('يرجى إدخال القيم المطلوبة.');
    }
}

// وظائف لصفحة إدخال الأسماء والدرجات (names.html)
function generateStudentFields(numStudents, fullScore) {
    const table = document.getElementById('studentsTable');
    if (!table) return;
    
    table.innerHTML = ''; // مسح أي محتوى سابق

    for (let i = 1; i <= numStudents; i++) {
        const row = document.createElement('div');
        row.className = 'student-row';

        // عمود الاسم
        const nameCell = document.createElement('div');
        nameCell.className = 'student-name';
        nameCell.innerHTML = `<input type="text" placeholder="اسم الطالب ${i}" required>`;
        row.appendChild(nameCell);

        // عمود الدرجة
        const scoreCell = document.createElement('div');
        scoreCell.className = 'student-score';
        scoreCell.innerHTML = `<input type="number" placeholder="الدرجة" min="0" max="${fullScore}" required>`;
        row.appendChild(scoreCell);

        // كلمة "من"
        const labelCell = document.createElement('div');
        labelCell.className = 'score-label';
        labelCell.textContent = 'من';
        row.appendChild(labelCell);

        // الدرجة الكاملة
        const fullCell = document.createElement('div');
        fullCell.className = 'score-label';
        fullCell.textContent = fullScore;
        row.appendChild(fullCell);

        table.appendChild(row);
    }
}

function generateResults() {
    const inputs = document.querySelectorAll('.student-row input');
    const students = [];
    let isValid = true;

    // كل صف يحتوي على inputين فقط: الاسم والدرجة
    for (let i = 0; i < inputs.length; i += 2) {
        const name = inputs[i].value.trim();
        const score = parseInt(inputs[i + 1].value) || 0;
        if (!name) {
            isValid = false;
            break;
        }
        students.push({ name, score });
    }

    if (!isValid || students.length === 0) {
        alert('يرجى إدخال جميع الأسماء والدرجات.');
        return;
    }

    const fullScore = localStorage.getItem('fullScore');
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('fullScore', fullScore);
    window.location.href = 'result.html';
}

// وظائف لصفحة النتائج (result.html)
function displayResults() {
    const studentsData = localStorage.getItem('students');
    const fullScore = localStorage.getItem('fullScore') || '100';

    if (!studentsData) {
        alert('لا توجد بيانات. يرجى العودة إلى الصفحة السابقة.');
        window.location.href = 'names.html';
        return;
    }

    const students = JSON.parse(studentsData);

    if (students.length === 0) {
        alert('لا توجد بيانات طلاب. يرجى العودة إلى الصفحة السابقة.');
        window.location.href = 'names.html';
        return;
    }

    // ترتيب الطلاب تنازليًا حسب الدرجات
    students.sort((a, b) => b.score - a.score);

    const list = document.getElementById('resultsList');
    if (!list) return;

    list.innerHTML = '';

    students.forEach(student => {
        const li = document.createElement('li');
        li.textContent = `${student.name} : ${student.score} من ${fullScore}`;
        list.appendChild(li);
    });
}

function copyResults() {
    const titleInput = document.getElementById('resultTitle');
    const list = document.getElementById('resultsList');
    
    if (!titleInput || !list) {
        alert('خطأ في تحميل الصفحة.');
        return;
    }

    const title = titleInput.value || 'درجات الامتحان';
    const items = Array.from(list.children).map(li => li.textContent).join('\n');
    const content = `${title}\n\n${items}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(content).then(() => {
            alert('تم نسخ النتائج إلى الحافظة بنجاح!');
        }).catch(err => {
            console.error('فشل في النسخ: ', err);
            fallbackCopy(content);
        });
    } else {
        fallbackCopy(content);
    }
}

function fallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            alert('تم نسخ النتائج إلى الحافظة بنجاح!');
        } else {
            alert('فشل في النسخ. يرجى المحاولة مرة أخرى.');
        }
    } catch (err) {
        console.error('فشل في النسخ: ', err);
        alert('فشل في النسخ. يرجى استخدام Ctrl+C يدويًا.');
    }
    document.body.removeChild(textArea);
}

// تهيئة الصفحة عند تحميلها
document.addEventListener('DOMContentLoaded', function() {
    const currentPath = window.location.pathname;

    if (currentPath.includes('names.html')) {
        const numStudents = localStorage.getItem('numStudents');
        const fullScore = localStorage.getItem('fullScore');
        if (numStudents && fullScore) {
            generateStudentFields(parseInt(numStudents), parseInt(fullScore));
        } else {
            alert('خطأ في البيانات. يرجى العودة إلى الصفحة الرئيسية.');
            window.location.href = 'index.html';
        }
    } else if (currentPath.includes('result.html')) {
        displayResults();
    }
    // لصفحة index.html، لا حاجة لتهيئة إضافية
});