document.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "BOOKSHELF_APP_DATA";
  let books = [];
  let isEditing = false;

  // Referensi Elemen DOM
  const bookForm = document.getElementById("bookForm");
  const bookIdInput = document.getElementById("bookIdIsEditing");
  const searchBook = document.getElementById("searchBook");
  const incompleteBookList = document.getElementById("incompleteBookList");
  const completeBookList = document.getElementById("completeBookList");
  const checkbox = document.getElementById("bookFormIsComplete");
  const rackStatusText = document.getElementById("rackStatus");
  const submitButton = document.getElementById("bookFormSubmit");

  // 1. Muat data dari LocalStorage
  if (localStorage.getItem(STORAGE_KEY)) {
    books = JSON.parse(localStorage.getItem(STORAGE_KEY));
  }

  // 2. Update teks tombol secara dinamis
  checkbox.addEventListener("change", function () {
    rackStatusText.innerText = checkbox.checked
      ? "Selesai dibaca"
      : "Belum selesai dibaca";
  });

  // 3. Fungsi render data
  function renderBooks(filteredBooks = books) {
    incompleteBookList.innerHTML = "";
    completeBookList.innerHTML = "";

    for (const book of filteredBooks) {
      const bookElement = createBookElement(book);
      if (book.isComplete) {
        completeBookList.append(bookElement);
      } else {
        incompleteBookList.append(bookElement);
      }
    }
  }

  // 4. Fungsi membuat elemen buku
  function createBookElement(book) {
    const container = document.createElement("div");
    container.classList.add("book_item");
    container.setAttribute("data-testid", "bookItem");
    container.setAttribute("data-bookid", book.id);

    const title = document.createElement("h3");
    title.setAttribute("data-testid", "bookItemTitle");
    title.innerText = book.title;

    const author = document.createElement("p");
    author.setAttribute("data-testid", "bookItemAuthor");
    author.innerText = `Penulis: ${book.author}`;

    const year = document.createElement("p");
    year.setAttribute("data-testid", "bookItemYear");
    year.innerText = `Tahun: ${book.year}`;

    const actionGroup = document.createElement("div");
    actionGroup.classList.add("action_group");

    // Tombol Ganti Status
    const statusButton = document.createElement("button");
    statusButton.classList.add("btn-status");
    statusButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    statusButton.innerText = book.isComplete
      ? "Belum Selesai"
      : "Selesai dibaca";
    statusButton.addEventListener("click", function () {
      toggleBookStatus(book.id);
    });

    // Tombol Edit
    const editButton = document.createElement("button");
    editButton.classList.add("btn-edit");
    editButton.setAttribute("data-testid", "bookItemEditButton");
    editButton.innerText = "Edit Buku";
    editButton.addEventListener("click", function () {
      editBook(book.id);
    });

    // Tombol Hapus
    const deleteButton = document.createElement("button");
    deleteButton.classList.add("btn-delete");
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
    deleteButton.innerText = "Hapus Buku";
    deleteButton.addEventListener("click", function () {
      removeBook(book.id);
    });

    actionGroup.append(statusButton, editButton, deleteButton);
    container.append(title, author, year, actionGroup);

    return container;
  }

  // 5. Simpan Data
  function updateData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    renderBooks();
  }

  // 6. Logika Tambah & Edit (Sesuai Kriteria Foto)
  bookForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = document.getElementById("bookFormTitle").value;
    const author = document.getElementById("bookFormAuthor").value;
    const year = parseInt(document.getElementById("bookFormYear").value);
    const isComplete = checkbox.checked;

    if (isEditing) {
      const idToEdit = parseInt(bookIdInput.value);
      const index = books.findIndex((b) => b.id === idToEdit);

      if (index !== -1) {
        books[index] = { ...books[index], title, author, year, isComplete };
      }
      isEditing = false;
      submitButton.innerText = "Masukkan Buku ke rak";
    } else {
      const bookObject = {
        id: +new Date(), // ID unik menggunakan timestamp
        title,
        author,
        year,
        isComplete,
      };
      books.push(bookObject);
    }

    updateData();
    bookForm.reset();
    rackStatusText.innerText = "Belum selesai dibaca";
  });

  // 7. Fungsi Interaksi (Tidak menggunakan window.)
  function toggleBookStatus(id) {
    const index = books.findIndex((b) => b.id === id);
    if (index !== -1) {
      books[index].isComplete = !books[index].isComplete;
      updateData();
    }
  }

  function removeBook(id) {
    const index = books.findIndex((b) => b.id === id);
    if (index !== -1) {
      books.splice(index, 1);
      updateData();
    }
  }

  function editBook(id) {
    const book = books.find((b) => b.id === id);
    if (book) {
      document.getElementById("bookFormTitle").value = book.title;
      document.getElementById("bookFormAuthor").value = book.author;
      document.getElementById("bookFormYear").value = book.year;
      checkbox.checked = book.isComplete;

      isEditing = true;
      bookIdInput.value = book.id;
      submitButton.innerText = "Simpan Perubahan";
      bookForm.scrollIntoView({ behavior: "smooth" });
    }
  }

  // 8. Fitur Pencarian
  searchBook.addEventListener("submit", function (e) {
    e.preventDefault();
    const query = document
      .getElementById("searchBookTitle")
      .value.toLowerCase();
    const filtered = books.filter((b) => b.title.toLowerCase().includes(query));
    renderBooks(filtered);
  });

  // Render awal
  renderBooks();
});
