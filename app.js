// Global State
let allData = [];
let filteredData = [];
let currentPage = 1;
const itemsPerPage = 50;

// Column mappings (Arabic column names from JSON)
const columns = {
    governorate: 'المحافظة',
    area: 'المنطقة',
    providerType: 'نوع مقدم الخدمة',
    mainSpecialty: 'التخصص الرئيسي',
    subSpecialty: 'التخصص الفرعي',
    providerName: 'إسم مقدم الخدمة',
    address: 'العنوان',
    phone: 'التليفون',
    discount: 'الاسعار المتفق عليها'
};

// DOM Elements
const elements = {
    loading: document.getElementById('loading'),
    resultsSection: document.getElementById('resultsSection'),
    resultsBody: document.getElementById('resultsBody'),
    emptyState: document.getElementById('emptyState'),
    totalCount: document.getElementById('totalCount'),
    filteredCount: document.getElementById('filteredCount'),
    searchInput: document.getElementById('searchInput'),
    filterGovernorate: document.getElementById('filterGovernorate'),
    filterArea: document.getElementById('filterArea'),
    filterProviderType: document.getElementById('filterProviderType'),
    filterMainSpecialty: document.getElementById('filterMainSpecialty'),
    filterSubSpecialty: document.getElementById('filterSubSpecialty'),
    clearFilters: document.getElementById('clearFilters'),
    exportBtn: document.getElementById('exportBtn'),
    prevPage: document.getElementById('prevPage'),
    nextPage: document.getElementById('nextPage'),
    pageInfo: document.getElementById('pageInfo')
};

// Initialize App
async function init() {
    try {
        await loadData();
        populateFilters();
        setupEventListeners();
        applyFilters();
        hideLoading();
    } catch (error) {
        console.error('Error initializing app:', error);
        alert('حدث خطأ في تحميل البيانات');
    }
}

// Load JSON Data
async function loadData() {
    const response = await fetch('data.json');
    allData = await response.json();
    filteredData = [...allData];
    elements.totalCount.textContent = allData.length.toLocaleString('ar-EG');
}

// Populate Filter Dropdowns
function populateFilters() {
    populateFilter(elements.filterGovernorate, columns.governorate);
    populateFilter(elements.filterArea, columns.area);
    populateFilter(elements.filterProviderType, columns.providerType);
    populateFilter(elements.filterMainSpecialty, columns.mainSpecialty);
    populateFilter(elements.filterSubSpecialty, columns.subSpecialty);
}

function populateFilter(selectElement, columnName) {
    const uniqueValues = [...new Set(allData
        .map(item => item[columnName])
        .filter(value => value !== null && value !== undefined && value !== '')
    )].sort();

    uniqueValues.forEach(value => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value;
        selectElement.appendChild(option);
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Search input with debounce
    let searchTimeout;
    elements.searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentPage = 1;
            applyFilters();
        }, 300);
    });

    // Filter dropdowns
    [
        elements.filterGovernorate,
        elements.filterArea,
        elements.filterProviderType,
        elements.filterMainSpecialty,
        elements.filterSubSpecialty
    ].forEach(filter => {
        filter.addEventListener('change', () => {
            currentPage = 1;
            applyFilters();
        });
    });

    // Clear filters button
    elements.clearFilters.addEventListener('click', clearAllFilters);

    // Export button
    elements.exportBtn.addEventListener('click', exportToCSV);

    // Pagination
    elements.prevPage.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    elements.nextPage.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredData.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
}

// Apply Filters
function applyFilters() {
    const searchTerm = elements.searchInput.value.toLowerCase().trim();
    const governorate = elements.filterGovernorate.value;
    const area = elements.filterArea.value;
    const providerType = elements.filterProviderType.value;
    const mainSpecialty = elements.filterMainSpecialty.value;
    const subSpecialty = elements.filterSubSpecialty.value;

    filteredData = allData.filter(item => {
        // Search filter (searches across all text fields)
        if (searchTerm) {
            const searchableText = [
                item[columns.governorate],
                item[columns.area],
                item[columns.providerType],
                item[columns.mainSpecialty],
                item[columns.subSpecialty],
                item[columns.providerName],
                item[columns.address],
                item[columns.phone],
                item[columns.discount]
            ].join(' ').toLowerCase();

            if (!searchableText.includes(searchTerm)) {
                return false;
            }
        }

        // Dropdown filters
        if (governorate && item[columns.governorate] !== governorate) return false;
        if (area && item[columns.area] !== area) return false;
        if (providerType && item[columns.providerType] !== providerType) return false;
        if (mainSpecialty && item[columns.mainSpecialty] !== mainSpecialty) return false;
        if (subSpecialty && item[columns.subSpecialty] !== subSpecialty) return false;

        return true;
    });

    elements.filteredCount.textContent = filteredData.length.toLocaleString('ar-EG');
    renderTable();
}

// Render Table
function renderTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = filteredData.slice(startIndex, endIndex);

    if (filteredData.length === 0) {
        elements.emptyState.style.display = 'block';
        elements.resultsBody.innerHTML = '';
        updatePagination();
        return;
    }

    elements.emptyState.style.display = 'none';

    elements.resultsBody.innerHTML = pageData.map((item, index) => {
        const rowNumber = startIndex + index + 1;
        return `
            <tr>
                <td>${rowNumber}</td>
                <td>${item[columns.governorate] || '-'}</td>
                <td>${item[columns.area] || '-'}</td>
                <td>${item[columns.providerType] || '-'}</td>
                <td>${item[columns.mainSpecialty] || '-'}</td>
                <td>${item[columns.subSpecialty] || '-'}</td>
                <td>${item[columns.providerName] || '-'}</td>
                <td>${item[columns.address] || '-'}</td>
                <td>${item[columns.phone] || '-'}</td>
                <td>${item[columns.discount] || '-'}</td>
            </tr>
        `;
    }).join('');

    updatePagination();
}

// Update Pagination
function updatePagination() {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    elements.pageInfo.textContent = `صفحة ${currentPage.toLocaleString('ar-EG')} من ${totalPages.toLocaleString('ar-EG')}`;

    elements.prevPage.disabled = currentPage === 1;
    elements.nextPage.disabled = currentPage === totalPages || totalPages === 0;
}

// Clear All Filters
function clearAllFilters() {
    elements.searchInput.value = '';
    elements.filterGovernorate.value = '';
    elements.filterArea.value = '';
    elements.filterProviderType.value = '';
    elements.filterMainSpecialty.value = '';
    elements.filterSubSpecialty.value = '';
    currentPage = 1;
    applyFilters();
}

// Export to CSV
function exportToCSV() {
    if (filteredData.length === 0) {
        alert('لا توجد بيانات للتصدير');
        return;
    }

    // Create CSV header
    const headers = Object.values(columns);
    let csv = '\ufeff' + headers.join(',') + '\n'; // UTF-8 BOM for Excel

    // Add data rows
    filteredData.forEach(item => {
        const row = Object.values(columns).map(col => {
            const value = item[col] || '';
            // Escape quotes and wrap in quotes if contains comma
            return `"${String(value).replace(/"/g, '""')}"`;
        });
        csv += row.join(',') + '\n';
    });

    // Create download link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `discount_cards_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Hide Loading
function hideLoading() {
    elements.loading.style.display = 'none';
    elements.resultsSection.style.display = 'block';
}

// Start the app
init();
