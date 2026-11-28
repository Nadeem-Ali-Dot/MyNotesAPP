import {
  Component,
  inject,
  OnInit,
  signal,
  computed,
  ChangeDetectionStrategy
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, finalize } from 'rxjs';

import {
  LucideAngularModule,
  Menu,
  NotebookPen,
  StickyNote,
  Pin,
  PinOff,
  Archive,
  ArchiveRestore,
  Trash2,
  Search,
  Plus,
  Pencil,
  Folder,
  LogOut,
  X,
  Check,
  RotateCcw,
  LayoutGrid,
  List,
  UserCircle
} from 'lucide-angular';

import { AuthService }
  from '../../core/services/auth.service';

import { NoteService }
  from '../../core/services/note.service';

import { CategoryService }
  from '../../core/services/category.service';

import {
  Note,
  NoteInput,
  NoteStatus,
  Category
} from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {

  // Dependency Injection

  private readonly auth = inject(AuthService);

  private readonly noteService = inject(NoteService);

  private readonly categoryService = inject(CategoryService);


  // Icons

  readonly icons = {
    Menu,
    NotebookPen,
    StickyNote,
    Pin,
    PinOff,
    Archive,
    ArchiveRestore,
    Trash2,
    Search,
    Plus,
    Pencil,
    Folder,
    LogOut,
    X,
    Check,
    RotateCcw,
    LayoutGrid,
    List,
    UserCircle
  };


  // Data Signals

  readonly notes = signal<Note[]>([]);

  readonly categories = signal<Category[]>([]);


  // Filter Signals

  readonly status = signal<NoteStatus>('active');

  readonly categoryId = signal<number | null>(null);

  readonly search = signal('');


  // UI State Signals

  readonly loading = signal(false);

  readonly saving = signal(false);

  readonly error = signal('');

  readonly sidebarOpen = signal(true);

  readonly gridView = signal(true);

  readonly editorOpen = signal(false);


  // Editor Signals

  readonly editingId = signal<number | null>(null);

  readonly newCategory = signal('');

  readonly categoryEditorOpen = signal(false);

  readonly categorySaving = signal(false);


  // Request tracking

  private requestId = 0;


  // Static Colors

  readonly colors = [
    '#FFFFFF',
    '#FFF4CC',
    '#E0EDFF',
    '#DCEFE2',
    '#EEE4FA',
    '#FCE0E4',
    '#FFE5CC',
    '#D8F3F0'
  ];


  // Static Navigation

  readonly navigation = [
    {
      label: 'All notes',
      status: 'active' as NoteStatus,
      icon: StickyNote
    },
    {
      label: 'Pinned',
      status: 'pinned' as NoteStatus,
      icon: Pin
    },
    {
      label: 'Archive',
      status: 'archived' as NoteStatus,
      icon: Archive
    },
    {
      label: 'Trash',
      status: 'trash' as NoteStatus,
      icon: Trash2
    }
  ];


  // Form Signal

  readonly form = signal<NoteInput>({
    title: '',
    content: '',
    color: '#FFFFFF',
    categoryId: null
  });


  // Computed Signals

  readonly heading = computed(() => {

    const id = this.categoryId();

    if (id !== null) {

      return this.categories().find(
        c => c.id === id
      )?.name || 'Category';

    }

    return this.navigation.find(
      n => n.status === this.status()
    )?.label || 'All notes';

  });


  readonly noteCount = computed(
    () => this.notes().length
  );


  readonly isEditing = computed(
    () => this.editingId() !== null
  );


  readonly isFormValid = computed(() => {

    const title = this.form().title.trim();

    return title.length > 0 &&
           title.length <= 200;

  });


  readonly canSave = computed(
    () => this.isFormValid() && !this.saving()
  );


  readonly userName = signal(
    this.auth.session?.fullName || 'User'
  );


  readonly userInitial = computed(
    () => this.userName().charAt(0).toUpperCase()
  );


  // Lifecycle Hook

  ngOnInit(): void {

    this.loadNotes();

    this.loadCategories();

  }


  // Load Notes

  loadNotes(): void {

    const id = ++this.requestId;

    this.loading.set(true);

    this.error.set('');

    this.noteService.list(
      this.status(),
      this.search(),
      this.categoryId()
    ).subscribe({

      next: notes => {

        if (id !== this.requestId) return;

        this.notes.set(notes);

        this.loading.set(false);

      },

      error: err => {

        if (id !== this.requestId) return;

        this.loading.set(false);

        this.handleError(err);

      }

    });

  }


  // Load Categories

  loadCategories(): void {

    this.categoryService.list().subscribe({

      next: categories => {

        this.categories.set(categories);

      },

      error: err => this.handleError(err)

    });

  }


  // Select Status

  selectStatus(status: NoteStatus): void {

    this.status.set(status);

    this.categoryId.set(null);

    this.loadNotes();

  }


  // Select Category

  selectCategory(id: number): void {

    this.categoryId.set(id);

    this.status.set('active');

    this.loadNotes();

  }


  // Toggle Sidebar

  toggleSidebar(): void {

    this.sidebarOpen.update(value => !value);

  }


  // Toggle Grid / List View

  toggleGridView(): void {

    this.gridView.update(value => !value);

  }


  // Toggle Category Editor

  toggleCategoryEditor(): void {

    this.categoryEditorOpen.update(value => !value);

  }


  // Update Form Title

  updateTitle(title: string): void {

    this.form.update(form => ({
      ...form,
      title
    }));

  }


  // Update Form Content

  updateContent(content: string): void {

    this.form.update(form => ({
      ...form,
      content
    }));

  }


  // Update Form Category

  updateCategory(categoryId: number | null): void {

    this.form.update(form => ({
      ...form,
      categoryId
    }));

  }


  // Update Form Color

  updateColor(color: string): void {

    this.form.update(form => ({
      ...form,
      color
    }));

  }


  // Open Note Editor

  openEditor(note?: Note): void {

    if (this.saving()) return;

    this.error.set('');

    if (note) {

      this.editingId.set(note.id);

      this.form.set({
        title: note.title,
        content: note.content,
        color: note.color,
        categoryId: note.categoryId
      });

    } else {

      this.editingId.set(null);

      this.form.set({
        title: '',
        content: '',
        color: '#FFFFFF',
        categoryId: this.categoryId()
      });

    }

    this.editorOpen.set(true);

  }


  // Close Note Editor

  closeEditor(): void {

    if (this.saving()) return;

    this.editorOpen.set(false);

  }


  // Create or Update Note

  saveNote(): void {

    if (!this.canSave()) return;

    this.saving.set(true);

    this.error.set('');

    const body: NoteInput = {
      ...this.form(),
      title: this.form().title.trim()
    };

    const id = this.editingId();

    const request = id === null
      ? this.noteService.create(body)
      : this.noteService.update(id, body);

    request.pipe(

      finalize(() => {

        this.saving.set(false);

      })

    ).subscribe({

      next: () => {

        this.editorOpen.set(false);

        this.loadNotes();

      },

      error: err => this.handleError(err)

    });

  }


  // Pin or Unpin Note

  togglePin(note: Note): void {

    this.execute(
      this.noteService.pin(
        note.id,
        !note.isPinned
      )
    );

  }


  // Archive or Unarchive Note

  toggleArchive(note: Note): void {

    this.execute(
      this.noteService.archive(
        note.id,
        !note.isArchived
      )
    );

  }


  // Move Note to Trash

  deleteNote(note: Note): void {

    if (!confirm('Move this note to trash?')) {
      return;
    }

    this.execute(
      this.noteService.delete(note.id)
    );

  }


  // Restore Note

  restoreNote(note: Note): void {

    this.execute(
      this.noteService.restore(note.id)
    );

  }


  // Permanent Delete

  permanentDelete(note: Note): void {

    if (!confirm(
      'Permanently delete this note? This cannot be undone.'
    )) {
      return;
    }

    this.execute(
      this.noteService.permanent(note.id)
    );

  }


  // Create Category

  createCategory(): void {

    const name = this.newCategory().trim();

    if (
      !name ||
      name.length > 100 ||
      this.categorySaving()
    ) {
      return;
    }

    this.categorySaving.set(true);

    this.error.set('');

    this.categoryService.create(name).pipe(

      finalize(() => {

        this.categorySaving.set(false);

      })

    ).subscribe({

      next: () => {

        this.newCategory.set('');

        this.categoryEditorOpen.set(false);

        this.loadCategories();

      },

      error: err => this.handleError(err)

    });

  }


  // Rename Category

  renameCategory(category: Category): void {

    const name = prompt(
      'Enter category name',
      category.name
    )?.trim();

    if (!name || name.length > 100) return;

    this.error.set('');

    this.categoryService.update(
      category.id,
      name
    ).subscribe({

      next: () => {

        this.loadCategories();

        this.loadNotes();

      },

      error: err => this.handleError(err)

    });

  }


  // Delete Category

  deleteCategory(category: Category): void {

    if (!confirm(
      'Delete this category? Its notes will be kept.'
    )) {
      return;
    }

    this.error.set('');

    this.categoryService.delete(
      category.id
    ).subscribe({

      next: () => {

        if (this.categoryId() === category.id) {

          this.categoryId.set(null);

        }

        if (this.form().categoryId === category.id) {

          this.updateCategory(null);

        }

        this.loadCategories();

        this.loadNotes();

      },

      error: err => this.handleError(err)

    });

  }


  // Common API Execution

  private execute(
    request: Observable<unknown>
  ): void {

    this.error.set('');

    request.subscribe({

      next: () => this.loadNotes(),

      error: err => this.handleError(err)

    });

  }


  // Error Handling

  private handleError(
    err: HttpErrorResponse
  ): void {

    this.error.set(

      err.status === 0
        ? 'Unable to connect to the server.'
        : err.error?.message
          || 'Something went wrong. Please try again.'

    );

  }


  // Clear Error

  clearError(): void {

    this.error.set('');

  }


  // Logout

  logout(): void {

    this.auth.logout();

  }

}