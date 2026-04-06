// Dữ liệu mẫu (Giả lập database)
const moviesData = [
    {
        id: 1,
        title: "Inception",
        year: 2010,
        genres: ["Hành động", "Viễn tưởng"],
        director: "Christopher Nolan",
        actors: "Leonardo DiCaprio, Joseph Gordon-Levitt",
        plot: "Một tên trộm có khả năng đi vào giấc mơ của người khác để đánh cắp bí mật.",
        poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg"
    },
    {
        id: 2,
        title: "The Dark Knight",
        year: 2008,
        genres: ["Hành động", "Tội phạm", "Kịch tính"],
        director: "Christopher Nolan",
        actors: "Christian Bale, Heath Ledger",
        plot: "Khi kẻ đe dọa được gọi là Joker gây ra sự hỗn loạn, Batman phải đối mặt với thử thách tâm lý lớn nhất.",
        poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg"
    },
    {
        id: 3,
        title: "Interstellar",
        year: 2014,
        genres: ["Phiêu lưu", "Kịch tính", "Viễn tưởng"],
        director: "Christopher Nolan",
        actors: "Matthew McConaughey, Anne Hathaway",
        plot: "Một nhóm thám hiểm đi qua một lỗ sâu vũ trụ để tìm kiếm một ngôi nhà mới cho nhân loại.",
        poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg"
    },
    {
        id: 4,
        title: "Parasite",
        year: 2019,
        genres: ["Hài hước", "Kịch tính", "Giật gân"],
        director: "Bong Joon Ho",
        actors: "Song Kang-ho, Lee Sun-kyun",
        plot: "Lòng tham và sự phân biệt giai cấp đe dọa mối quan hệ cộng sinh giữa gia đình giàu có Park và gia đình nghèo Kim.",
        poster: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg"
    },
    {
        id: 5,
        title: "Avengers: Endgame",
        year: 2019,
        genres: ["Hành động", "Phiêu lưu", "Viễn tưởng"],
        director: "Anthony Russo, Joe Russo",
        actors: "Robert Downey Jr., Chris Evans",
        plot: "Sau những sự kiện tàn khốc của Infinity War, vũ trụ đang trong tình trạng điêu tàn. Các Avengers tập hợp lại một lần nữa.",
        poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg"
    },
    {
        id: 6,
        title: "Spirited Away",
        year: 2001,
        genres: ["Hoạt hình", "Phiêu lưu", "Gia đình"],
        director: "Hayao Miyazaki",
        actors: "Rumi Hiiragi, Miyu Irino",
        plot: "Một cô bé 10 tuổi lang thang vào một thế giới được cai trị bởi các vị thần, phù thủy và linh hồn.",
        poster: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkBg8lSZo.jpg"
    }
];

// --- Trạng thái ứng dụng ---
let currentSearchTerm = "";
let selectedGenres = [];

// --- Chọn các phần tử DOM ---
const movieListEl = document.getElementById("movie-list");
const genreFiltersEl = document.getElementById("genre-filters");
const searchInput = document.getElementById("search-input");
const themeToggleBtn = document.getElementById("theme-toggle");
const modal = document.getElementById("movie-modal");
const modalBody = document.getElementById("modal-body");
const closeModalBtn = document.querySelector(".close-btn");

// --- 1. Khởi tạo ứng dụng ---
function init() {
    setupTheme();
    generateGenreCheckboxes();
    renderMovies(moviesData);
    setupEventListeners();
}

// --- 2. Render danh sách phim ---
function renderMovies(movies) {
    movieListEl.innerHTML = ""; // Xóa dữ liệu cũ
    
    if (movies.length === 0) {
        movieListEl.innerHTML = "<p>Không tìm thấy bộ phim nào phù hợp.</p>";
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement("div");
        card.classList.add("movie-card");
        card.dataset.id = movie.id; // Lưu id để dùng cho Modal
        
        card.innerHTML = `
            <img src="${movie.poster}" alt="${movie.title} Poster" loading="lazy">
            <div class="card-info">
                <h3>${movie.title}</h3>
                <p>${movie.year} • ${movie.genres.slice(0, 2).join(', ')}</p>
            </div>
        `;
        movieListEl.appendChild(card);
    });
}

// --- 3. Tạo Checkbox Thể loại tự động ---
function generateGenreCheckboxes() {
    // Thu thập tất cả các thể loại và dùng Set để loại bỏ trùng lặp
    const allGenres = moviesData.flatMap(movie => movie.genres);
    const uniqueGenres = [...new Set(allGenres)].sort();

    genreFiltersEl.innerHTML = uniqueGenres.map(genre => `
        <label>
            <input type="checkbox" value="${genre}" class="genre-checkbox">
            ${genre}
        </label>
    `).join("");
}

// --- 4. Logic Lọc phim (Kết hợp Tìm kiếm + Checkbox) ---
function filterMovies() {
    const filtered = moviesData.filter(movie => {
        // Điều kiện 1: Tên phim khớp từ khóa (không phân biệt hoa thường)
        const matchesSearch = movie.title.toLowerCase().includes(currentSearchTerm.toLowerCase());
        
        // Điều kiện 2: Phim có chứa ÍT NHẤT MỘT thể loại được chọn (hoặc mảng chọn rỗng)
        const matchesGenre = selectedGenres.length === 0 || 
                             movie.genres.some(genre => selectedGenres.includes(genre));

        return matchesSearch && matchesGenre;
    });

    renderMovies(filtered);
}

// --- 5. Hàm Debounce cho ô tìm kiếm ---
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// --- 6. Xử lý Modal ---
function openModal(movieId) {
    const movie = moviesData.find(m => m.id === parseInt(movieId));
    if (!movie) return;

    modalBody.innerHTML = `
        <div class="modal-inner">
            <img src="${movie.poster}" alt="${movie.title}">
            <div class="modal-details">
                <h2>${movie.title} (${movie.year})</h2>
                <p><strong>Thể loại:</strong> ${movie.genres.join(', ')}</p>
                <p><strong>Đạo diễn:</strong> ${movie.director}</p>
                <p><strong>Diễn viên:</strong> ${movie.actors}</p>
                <hr style="margin: 15px 0; border: 0; border-top: 1px solid var(--border-color);">
                <p><strong>Nội dung:</strong> ${movie.plot}</p>
            </div>
        </div>
    `;
    modal.style.display = "block";
}

function closeModal() {
    modal.style.display = "none";
}

// --- 7. Thiết lập Event Listeners ---
function setupEventListeners() {
    // Lắng nghe tìm kiếm với Debounce (500ms)
    searchInput.addEventListener("input", debounce((e) => {
        currentSearchTerm = e.target.value;
        filterMovies();
    }, 500));

    // Lắng nghe thay đổi Checkbox (Sử dụng Event Delegation)
    genreFiltersEl.addEventListener("change", (e) => {
        if (e.target.classList.contains("genre-checkbox")) {
            const checkboxes = document.querySelectorAll(".genre-checkbox:checked");
            // Cập nhật mảng selectedGenres bằng các giá trị đang được tick
            selectedGenres = Array.from(checkboxes).map(cb => cb.value);
            filterMovies();
        }
    });

    // Mở Modal (Event Delegation gắn trên container)
    movieListEl.addEventListener("click", (e) => {
        const card = e.target.closest(".movie-card");
        if (card) {
            openModal(card.dataset.id);
        }
    });

    // Đóng modal qua nút X hoặc click ra ngoài
    closeModalBtn.addEventListener("click", closeModal);
    window.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    // Dark/Light Mode toggle
    themeToggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        updateThemeIcon(isDark);
    });
}

// --- 8. Theme Management ---
function setupTheme() {
    const savedTheme = localStorage.getItem("theme");
    // Kiểm tra hệ điều hành user nếu chưa có lưu trong localStorage
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
        document.body.classList.add("dark-mode");
        updateThemeIcon(true);
    } else {
        updateThemeIcon(false);
    }
}

function updateThemeIcon(isDark) {
    themeToggleBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// Chạy ứng dụng khi DOM sẵn sàng
document.addEventListener("DOMContentLoaded", init);