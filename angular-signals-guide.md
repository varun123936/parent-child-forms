# Angular Signals: Complete Guide (Beginner to Advanced)

## Table of Contents
1. [Introduction to Signals](#introduction-to-signals)
2. [Basic Signals](#basic-signals)
3. [Computed Signals](#computed-signals)
4. [Effects](#effects)
5. [Signal Inputs](#signal-inputs)
6. [Signal Queries](#signal-queries)
7. [Advanced Patterns](#advanced-patterns)
8. [Real-World Production Examples](#real-world-production-examples)

---

## Introduction to Signals

### What are Signals?

**Simple Definition**: Signals are a new way to manage reactive state in Angular. Think of them as smart containers that hold values and automatically notify Angular when those values change.

**Why Signals?**
- **Better Performance**: Angular knows exactly what changed, so it only updates what's necessary
- **Simpler Code**: No more complex RxJS operators for simple state management
- **Easier to Debug**: Clear data flow makes tracking changes straightforward
- **Type Safety**: Full TypeScript support out of the box

**When to Use Signals?**
- Managing component state (user input, UI state)
- Sharing data between components
- Derived/calculated values
- Replacing simple BehaviorSubjects

**When NOT to Use Signals?**
- Complex async operations (still use RxJS)
- HTTP requests (use RxJS Observables)
- Time-based operations (intervals, debouncing - use RxJS)

---

## Basic Signals

### 1. Creating and Reading Signals

**What**: A signal is a wrapper around a value that tracks changes.

**Why**: To create reactive state that Angular can track efficiently.

**When**: Whenever you need component state that triggers updates.

```typescript
// user-profile.component.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  template: `
    <div class="profile">
      <h2>{{ username() }}</h2>
      <p>Age: {{ age() }}</p>
      <p>Email: {{ email() }}</p>
    </div>
  `
})
export class UserProfileComponent {
  // Creating signals - notice the () when reading values
  username = signal('John Doe');
  age = signal(25);
  email = signal('john@example.com');
  
  // IMPORTANT: Always call signals with () to read their value
  // username() returns 'John Doe'
  // username (without ()) returns the signal object itself
}
```

**Key Points**:
- Create with `signal(initialValue)`
- Read with `signalName()` - notice the parentheses!
- Signals are **read-only** in templates

---

### 2. Updating Signals

**What**: Three methods to change signal values.

**Why**: Different update patterns for different scenarios.

**When**: Use the appropriate method based on your needs.

```typescript
// counter.component.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  standalone: true,
  template: `
    <div class="counter">
      <h2>Count: {{ count() }}</h2>
      <button (click)="increment()">+1</button>
      <button (click)="decrement()">-1</button>
      <button (click)="reset()">Reset</button>
      <button (click)="double()">Double</button>
      
      <h3>User: {{ user().name }} ({{ user().role }})</h3>
      <button (click)="promoteUser()">Promote</button>
      <button (click)="updateFullUser()">Update User</button>
    </div>
  `,
  styles: [`
    .counter {
      padding: 20px;
      text-align: center;
    }
    button {
      margin: 5px;
      padding: 10px 20px;
      cursor: pointer;
    }
  `]
})
export class CounterComponent {
  count = signal(0);
  user = signal({ name: 'Alice', role: 'Developer' });

  // METHOD 1: set() - Replace entire value
  // When: You have a completely new value
  reset() {
    this.count.set(0);
  }

  // METHOD 2: update() - Modify based on current value
  // When: New value depends on old value
  increment() {
    this.count.update(current => current + 1);
  }

  decrement() {
    this.count.update(current => current - 1);
  }

  double() {
    this.count.update(current => current * 2);
  }

  // METHOD 3: mutate() - Modify object/array in place
  // When: Working with objects or arrays (ADVANCED - use carefully)
  promoteUser() {
    this.user.mutate(user => {
      user.role = 'Senior Developer';
    });
  }

  // For objects, you can also use update()
  updateFullUser() {
    this.user.update(current => ({
      ...current,
      name: 'Alice Smith',
      role: 'Tech Lead'
    }));
  }
}
```

**Best Practices**:
- Use `set()` for simple replacements
- Use `update()` when new value depends on current value
- Use `mutate()` sparingly (only for performance-critical object updates)
- For objects, prefer `update()` with spread operator for immutability

---

## Computed Signals

### What is a Computed Signal?

**Simple Definition**: A signal whose value is automatically calculated from other signals.

**Why**: Avoid manual calculations and keep derived state in sync automatically.

**When**: Whenever you need to calculate a value based on other signals.

```typescript
// shopping-cart.component.ts
import { Component, signal, computed } from '@angular/core';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  template: `
    <div class="cart">
      <h2>Shopping Cart</h2>
      
      <!-- Cart Items -->
      <div class="items">
        @for (item of items(); track item.id) {
          <div class="item">
            <span>{{ item.name }}</span>
            <span>\${{ item.price }} x {{ item.quantity }}</span>
            <button (click)="increaseQuantity(item.id)">+</button>
            <button (click)="decreaseQuantity(item.id)">-</button>
            <button (click)="removeItem(item.id)">Remove</button>
          </div>
        }
      </div>

      <!-- Computed Values Display -->
      <div class="summary">
        <p><strong>Total Items:</strong> {{ totalItems() }}</p>
        <p><strong>Subtotal:</strong> \${{ subtotal().toFixed(2) }}</p>
        <p><strong>Tax (10%):</strong> \${{ tax().toFixed(2) }}</p>
        <p><strong>Total:</strong> \${{ total().toFixed(2) }}</p>
        <p><strong>Discount:</strong> {{ discountMessage() }}</p>
        
        @if (hasDiscount()) {
          <p class="discount-badge">🎉 You saved \${{ discountAmount().toFixed(2) }}!</p>
        }
      </div>

      <button (click)="addSampleItem()" class="add-btn">Add Sample Item</button>
    </div>
  `,
  styles: [`
    .cart {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    .item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px;
      margin: 10px 0;
      background: #f5f5f5;
      border-radius: 4px;
    }
    .summary {
      margin-top: 20px;
      padding: 15px;
      background: #e8f5e9;
      border-radius: 4px;
    }
    .discount-badge {
      color: green;
      font-weight: bold;
    }
    button {
      margin: 0 5px;
      padding: 5px 10px;
      cursor: pointer;
    }
    .add-btn {
      width: 100%;
      padding: 10px;
      margin-top: 10px;
      background: #4CAF50;
      color: white;
      border: none;
      border-radius: 4px;
    }
  `]
})
export class ShoppingCartComponent {
  // Base signals (source of truth)
  items = signal<CartItem[]>([
    { id: 1, name: 'Laptop', price: 999, quantity: 1 },
    { id: 2, name: 'Mouse', price: 25, quantity: 2 }
  ]);

  // COMPUTED SIGNAL 1: Total number of items
  // Automatically recalculates when items() changes
  totalItems = computed(() => {
    return this.items().reduce((sum, item) => sum + item.quantity, 0);
  });

  // COMPUTED SIGNAL 2: Subtotal
  // Depends on items signal
  subtotal = computed(() => {
    return this.items().reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );
  });

  // COMPUTED SIGNAL 3: Tax calculation
  // Depends on subtotal (which is also computed!)
  tax = computed(() => {
    return this.subtotal() * 0.10;
  });

  // COMPUTED SIGNAL 4: Final total
  // Chains multiple computed signals
  total = computed(() => {
    return this.subtotal() + this.tax();
  });

  // COMPUTED SIGNAL 5: Discount logic
  // Complex business logic in computed signal
  hasDiscount = computed(() => {
    return this.subtotal() > 100;
  });

  discountAmount = computed(() => {
    return this.hasDiscount() ? this.subtotal() * 0.05 : 0;
  });

  discountMessage = computed(() => {
    const subtotal = this.subtotal();
    if (subtotal > 100) {
      return '5% discount applied!';
    }
    const needed = 100 - subtotal;
    return `Spend $${needed.toFixed(2)} more for 5% discount`;
  });

  // Methods to modify items
  increaseQuantity(id: number) {
    this.items.update(items =>
      items.map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }

  decreaseQuantity(id: number) {
    this.items.update(items =>
      items.map(item =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  }

  removeItem(id: number) {
    this.items.update(items => items.filter(item => item.id !== id));
  }

  addSampleItem() {
    const newId = Math.max(...this.items().map(i => i.id), 0) + 1;
    this.items.update(items => [
      ...items,
      { id: newId, name: 'Keyboard', price: 75, quantity: 1 }
    ]);
  }
}
```

**Key Benefits of Computed Signals**:
1. **Automatic Updates**: When `items` changes, ALL computed values update automatically
2. **Memoization**: Only recalculates when dependencies change
3. **Chainable**: Computed signals can depend on other computed signals
4. **Type Safe**: Full TypeScript inference

**Performance Note**: Computed signals are lazy - they only recalculate when read and dependencies change.

---

## Effects

### What is an Effect?

**Simple Definition**: Code that runs automatically when signals change (side effects).

**Why**: To perform actions in response to signal changes (logging, API calls, localStorage, etc.).

**When**: For side effects like saving data, logging, analytics, DOM manipulation.

```typescript
// theme-manager.component.ts
import { Component, signal, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

type Theme = 'light' | 'dark' | 'auto';

@Component({
  selector: 'app-theme-manager',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="theme-manager" [attr.data-theme]="currentTheme()">
      <h2>Theme Manager</h2>
      
      <div class="controls">
        <button (click)="setTheme('light')" 
                [class.active]="theme() === 'light'">
          ☀️ Light
        </button>
        <button (click)="setTheme('dark')" 
                [class.active]="theme() === 'dark'">
          🌙 Dark
        </button>
        <button (click)="setTheme('auto')" 
                [class.active]="theme() === 'auto'">
          🔄 Auto
        </button>
      </div>

      <div class="info">
        <p>Selected: {{ theme() }}</p>
        <p>Current: {{ currentTheme() }}</p>
        <p>Theme changes: {{ changeCount() }}</p>
      </div>

      <div class="logs">
        <h3>Effect Logs</h3>
        @for (log of logs(); track $index) {
          <div class="log">{{ log }}</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .theme-manager {
      padding: 20px;
      min-height: 400px;
      transition: background-color 0.3s, color 0.3s;
    }
    .theme-manager[data-theme="light"] {
      background: #ffffff;
      color: #000000;
    }
    .theme-manager[data-theme="dark"] {
      background: #1a1a1a;
      color: #ffffff;
    }
    .controls {
      margin: 20px 0;
    }
    button {
      margin: 5px;
      padding: 10px 20px;
      cursor: pointer;
      border: 2px solid #ccc;
      background: transparent;
      border-radius: 4px;
    }
    button.active {
      border-color: #4CAF50;
      background: #4CAF50;
      color: white;
    }
    .logs {
      margin-top: 20px;
      padding: 15px;
      background: rgba(0,0,0,0.05);
      border-radius: 4px;
      max-height: 200px;
      overflow-y: auto;
    }
    .log {
      padding: 5px;
      font-family: monospace;
      font-size: 12px;
    }
  `]
})
export class ThemeManagerComponent {
  // Signals
  theme = signal<Theme>('light');
  changeCount = signal(0);
  logs = signal<string[]>([]);

  // Computed signal
  currentTheme = signal<'light' | 'dark'>('light');

  constructor() {
    // EFFECT 1: Save theme to localStorage
    // Runs whenever theme() changes
    effect(() => {
      const selectedTheme = this.theme();
      localStorage.setItem('user-theme', selectedTheme);
      this.addLog(`💾 Saved theme to localStorage: ${selectedTheme}`);
    });

    // EFFECT 2: Apply theme to document
    // Real-world use: Changing CSS variables or classes
    effect(() => {
      const theme = this.theme();
      let appliedTheme: 'light' | 'dark' = 'light';

      if (theme === 'auto') {
        // Check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        appliedTheme = prefersDark ? 'dark' : 'light';
      } else {
        appliedTheme = theme;
      }

      this.currentTheme.set(appliedTheme);
      document.body.setAttribute('data-theme', appliedTheme);
      this.addLog(`🎨 Applied theme to document: ${appliedTheme}`);
    });

    // EFFECT 3: Track analytics
    // Runs when theme changes
    effect(() => {
      const theme = this.theme();
      // Simulate analytics call
      console.log('Analytics: Theme changed to', theme);
      this.addLog(`📊 Analytics tracked: theme=${theme}`);
      
      // Increment counter
      this.changeCount.update(c => c + 1);
    });

    // EFFECT 4: Load saved theme on init
    // This runs once on component creation
    effect(() => {
      const saved = localStorage.getItem('user-theme') as Theme;
      if (saved && saved !== this.theme()) {
        this.theme.set(saved);
        this.addLog(`📂 Loaded saved theme: ${saved}`);
      }
    }, { allowSignalWrites: true }); // Allow writing to signals in effect

    this.addLog('🚀 Component initialized');
  }

  setTheme(theme: Theme) {
    this.theme.set(theme);
  }

  private addLog(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.logs.update(logs => [...logs, `[${timestamp}] ${message}`]);
  }
}
```

### Effect Best Practices

```typescript
// effect-patterns.service.ts
import { Injectable, signal, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EffectPatternsService {
  private userId = signal<number | null>(null);
  private userData = signal<any>(null);

  constructor(private http: HttpClient) {
    // PATTERN 1: Cleanup with onCleanup
    effect((onCleanup) => {
      const id = this.userId();
      
      if (id) {
        // Start some operation
        const controller = new AbortController();
        
        fetch(`/api/users/${id}`, { signal: controller.signal })
          .then(res => res.json())
          .then(data => this.userData.set(data));

        // Cleanup function - runs before next effect or on destroy
        onCleanup(() => {
          controller.abort();
          console.log('Cleaned up previous request');
        });
      }
    });

    // PATTERN 2: Conditional effects
    effect(() => {
      const user = this.userData();
      
      // Only run if condition is met
      if (user && user.isPremium) {
        console.log('Premium user detected, loading premium features');
        // Load premium features
      }
    });

    // PATTERN 3: Manual effect cleanup
    const effectRef = effect(() => {
      console.log('This effect can be stopped manually');
    });

    // Later, you can destroy the effect
    // effectRef.destroy();
  }

  // PATTERN 4: Don't use effects for derived state
  // ❌ BAD - Don't do this
  badPattern() {
    const count = signal(0);
    const doubled = signal(0);
    
    effect(() => {
      doubled.set(count() * 2); // DON'T DO THIS
    });
  }

  // ✅ GOOD - Use computed instead
  goodPattern() {
    const count = signal(0);
    const doubled = computed(() => count() * 2); // DO THIS
  }
}
```

**When to Use Effects**:
- ✅ Saving to localStorage
- ✅ Making API calls based on signal changes
- ✅ Logging and analytics
- ✅ Synchronizing with external systems
- ✅ DOM manipulation (rare cases)

**When NOT to Use Effects**:
- ❌ Deriving values from other signals (use `computed` instead)
- ❌ Updating other signals (use `computed` or methods)
- ❌ Complex async operations (use RxJS)

---

## Signal Inputs

### What are Signal Inputs?

**Simple Definition**: Component inputs that are signals, allowing reactive input handling.

**Why**: Better performance, reactive composition, and cleaner code.

**When**: In Angular 17.1+, for all component inputs (replaces @Input).

```typescript
// user-card.component.ts
import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  isActive: boolean;
}

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="user-card" [class.inactive]="!user().isActive">
      <!-- Using signal inputs directly in template -->
      <img [src]="avatarUrl()" [alt]="user().name">
      
      <div class="info">
        <h3>{{ user().name }}</h3>
        <p>{{ user().email }}</p>
        <span class="role">{{ user().role }}</span>
        
        <!-- Computed from inputs -->
        <p class="status">{{ statusText() }}</p>
        
        @if (showActions()) {
          <div class="actions">
            <button (click)="handleEdit()">Edit</button>
            <button (click)="handleDelete()">Delete</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .user-card {
      display: flex;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 8px;
      margin: 10px 0;
      transition: opacity 0.3s;
    }
    .user-card.inactive {
      opacity: 0.5;
    }
    img {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      margin-right: 15px;
    }
    .role {
      background: #4CAF50;
      color: white;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
    }
    .actions button {
      margin: 5px 5px 0 0;
      padding: 5px 10px;
      cursor: pointer;
    }
  `]
})
export class UserCardComponent {
  // SIGNAL INPUT - Required
  // Old way: @Input({ required: true }) user!: User;
  user = input.required<User>();

  // SIGNAL INPUT - Optional with default
  // Old way: @Input() showActions = true;
  showActions = input<boolean>(true);

  // SIGNAL INPUT - Optional
  // Old way: @Input() size?: 'small' | 'medium' | 'large';
  size = input<'small' | 'medium' | 'large'>();

  // OUTPUT (using new output() function)
  // Old way: @Output() edit = new EventEmitter<User>();
  edit = output<User>();
  delete = output<number>();

  // COMPUTED from signal inputs
  avatarUrl = computed(() => {
    return this.user().avatar || 'assets/default-avatar.png';
  });

  statusText = computed(() => {
    const user = this.user();
    return user.isActive ? '🟢 Active' : '🔴 Inactive';
  });

  handleEdit() {
    this.edit.emit(this.user());
  }

  handleDelete() {
    this.delete.emit(this.user().id);
  }
}

// PARENT COMPONENT USING UserCard
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, UserCardComponent],
  template: `
    <div class="user-list">
      <h2>Team Members</h2>
      
      @for (user of users(); track user.id) {
        <app-user-card
          [user]="user"
          [showActions]="canEdit()"
          (edit)="onEditUser($event)"
          (delete)="onDeleteUser($event)"
        />
      }
      
      <button (click)="toggleEditMode()">
        {{ canEdit() ? 'Disable' : 'Enable' }} Edit Mode
      </button>
    </div>
  `,
  styles: [`
    .user-list {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
    }
    button {
      width: 100%;
      padding: 10px;
      margin-top: 10px;
      cursor: pointer;
    }
  `]
})
export class UserListComponent {
  users = signal<User[]>([
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com', 
      role: 'Developer', isActive: true },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com', 
      role: 'Designer', isActive: true },
    { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', 
      role: 'Manager', isActive: false }
  ]);

  canEdit = signal(false);

  toggleEditMode() {
    this.canEdit.update(value => !value);
  }

  onEditUser(user: User) {
    console.log('Editing user:', user);
    // Open edit modal, etc.
  }

  onDeleteUser(userId: number) {
    this.users.update(users => users.filter(u => u.id !== userId));
  }
}
```

### Input Transformations

```typescript
// input-transform.component.ts
import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-input-transform',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <p>Disabled: {{ disabled() }}</p>
      <p>Count: {{ count() }}</p>
      <p>Name: {{ name() }}</p>
    </div>
  `
})
export class InputTransformComponent {
  // Transform boolean string to boolean
  // Accepts: "true", "false", true, false
  disabled = input(false, {
    transform: (value: boolean | string) => {
      return typeof value === 'string' ? value === 'true' : value;
    }
  });

  // Transform string to number
  count = input(0, {
    transform: (value: string | number) => {
      return typeof value === 'string' ? parseInt(value, 10) : value;
    }
  });

  // Transform to uppercase
  name = input('', {
    transform: (value: string) => value.toUpperCase()
  });
}

// Usage in parent:
// <app-input-transform disabled="true" count="42" name="john" />
```

**Benefits of Signal Inputs**:
1. **Reactive**: Inputs are signals, can be used in computed/effects
2. **Type Safe**: Better TypeScript inference
3. **Required Inputs**: Built-in support with `input.required()`
4. **Transformations**: Easy input value transformations
5. **Cleaner**: No decorator boilerplate

---

## Signal Queries

### What are Signal Queries?

**Simple Definition**: Query DOM elements and child components as signals.

**Why**: Reactive access to view children, replacing @ViewChild and @ViewChildren.

**When**: Angular 17.2+, for querying DOM elements and components.

```typescript
// signal-queries.component.ts
import { 
  Component, 
  viewChild, 
  viewChildren, 
  contentChild,
  contentChildren,
  ElementRef,
  signal,
  effect
} from '@angular/core';
import { CommonModule } from '@angular/common';

// Child component for demonstration
@Component({
  selector: 'app-task-item',
  standalone: true,
  template: `
    <div class="task">
      <input type="checkbox" [checked]="completed()" 
             (change)="toggleComplete()">
      <span [class.completed]="completed()">{{ title() }}</span>
    </div>
  `,
  styles: [`
    .task {
      padding: 10px;
      margin: 5px 0;
      background: #f5f5f5;
      border-radius: 4px;
    }
    .completed {
      text-decoration: line-through;
      opacity: 0.6;
    }
  `]
})
export class TaskItemComponent {
  title = signal('');
  completed = signal(false);

  setTitle(title: string) {
    this.title.set(title);
  }

  toggleComplete() {
    this.completed.update(v => !v);
  }

  isCompleted(): boolean {
    return this.completed();
  }
}

@Component({
  selector: 'app-task-manager',
  standalone: true,
  imports: [CommonModule, TaskItemComponent],
  template: `
    <div class="task-manager">
      <h2>Task Manager with Signal Queries</h2>
      
      <!-- Reference element -->
      <input #taskInput 
             type="text" 
             placeholder="Enter task..."
             (keyup.enter)="addTask()">
      
      <button (click)="addTask()">Add Task</button>
      
      <!-- Task list -->
      <div class="tasks">
        @for (task of tasks(); track task.id) {
          <app-task-item />
        }
      </div>
      
      <div class="stats">
        <p>Total tasks: {{ tasks().length }}</p>
        <p>Completed: {{ completedCount() }}</p>
        <button (click)="completeAll()">Complete All</button>
        <button (click)="focusInput()">Focus Input</button>
      </div>
    </div>
  `,
  styles: [`
    .task-manager {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
    }
    input {
      width: 70%;
      padding: 10px;
      margin-right: 10px;
    }
    .stats {
      margin-top: 20px;
      padding: 15px;
      background: #e3f2fd;
      border-radius: 4px;
    }
    button {
      margin: 5px;
      padding: 8px 15px;
      cursor: pointer;
    }
  `]
})
export class TaskManagerComponent {
  tasks = signal<{id: number, title: string}[]>([]);
  completedCount = signal(0);

  // SIGNAL QUERY 1: Single element (replaces @ViewChild)
  // Old way: @ViewChild('taskInput') taskInput?: ElementRef<HTMLInputElement>;
  taskInput = viewChild<ElementRef<HTMLInputElement>>('taskInput');

  // SIGNAL QUERY 2: Required element
  // Will error if not found
  // requiredElement = viewChild.required<ElementRef>('someElement');

  // SIGNAL QUERY 3: Multiple components (replaces @ViewChildren)
  // Old way: @ViewChildren(TaskItemComponent) taskItems?: QueryList<TaskItemComponent>;
  taskItems = viewChildren(TaskItemComponent);

  // SIGNAL QUERY 4: Content children (for ng-content)
  // contentItems = contentChildren(SomeComponent);
  // contentItem = contentChild(SomeComponent);

  constructor() {
    // Initialize with sample tasks
    this.tasks.set([
      { id: 1, title: 'Learn Angular Signals' },
      { id: 2, title: 'Build a project' },
      { id: 3, title: 'Write tests' }
    ]);

    // EFFECT using signal queries
    effect(() => {
      const items = this.taskItems();
      
      // Initialize task items with titles
      items.forEach((item, index) => {
        const task = this.tasks()[index];
        if (task) {
          item.setTitle(task.title);
        }
      });
    });

    // EFFECT to track completed tasks
    effect(() => {
      const items = this.taskItems();
      const completed = items.filter(item => item.isCompleted()).length;
      this.completedCount.set(completed);
    });
  }

  addTask() {
    const input = this.taskInput();
    if (input) {
      const value = input.nativeElement.value.trim();
      if (value) {
        const newId = Math.max(...this.tasks().map(t => t.id), 0) + 1;
        this.tasks.update(tasks => [...tasks, { id: newId, title: value }]);
        input.nativeElement.value = '';
      }
    }
  }

  focusInput() {
    const input = this.taskInput();
    if (input) {
      input.nativeElement.focus();
    }
  }

  completeAll() {
    const items = this.taskItems();
    items.forEach(item => {
      if (!item.isCompleted()) {
        item.toggleComplete();
      }
    });
  }
}
```

**Benefits of Signal Queries**:
1. **Always up-to-date**: Automatically updates when view changes
2. **No undefined checks**: Works with signals' reactive nature
3. **Type safe**: Full TypeScript support
4. **Cleaner code**: No QueryList complexity

---

## Advanced Patterns

### 1. Signal-based State Management

```typescript
// product-store.service.ts
import { Injectable, signal, computed } from '@angular/core';

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

export interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  selectedCategory: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ProductStore {
  // Private state signal
  private state = signal<ProductState>({
    products: [],
    loading: false,
    error: null,
    selectedCategory: null
  });

  // Public selectors (computed signals)
  products = computed(() => this.state().products);
  loading = computed(() => this.state().loading);
  error = computed(() => this.state().error);
  selectedCategory = computed(() => this.state().selectedCategory);

  // Filtered products based on selected category
  filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const products = this.products();
    
    if (!category) return products;
    return products.filter(p => p.category === category);
  });

  // Available categories
  categories = computed(() => {
    const products = this.products();
    return [...new Set(products.map(p => p.category))];
  });

  // Statistics
  totalProducts = computed(() => this.products().length);
  inStockCount = computed(() => 
    this.products().filter(p => p.inStock).length
  );
  averagePrice = computed(() => {
    const products = this.products();
    if (products.length === 0) return 0;
    const total = products.reduce((sum, p) => sum + p.price, 0);
    return total / products.length;
  });

  // Actions (methods that update state)
  async loadProducts() {
    this.state.update(state => ({ ...state, loading: true, error: null }));

    try {
      // Simulate API call
      const products = await this.fetchProductsFromAPI();
      
      this.state.update(state => ({
        ...state,
        products,
        loading: false
      }));
    } catch (error) {
      this.state.update(state => ({
        ...state,
        loading: false,
        error: 'Failed to load products'
      }));
    }
  }

  setCategory(category: string | null) {
    this.state.update(state => ({ ...state, selectedCategory: category }));
  }

  addProduct(product: Product) {
    this.state.update(state => ({
      ...state,
      products: [...state.products, product]
    }));
  }

  updateProduct(id: number, updates: Partial<Product>) {
    this.state.update(state => ({
      ...state,
      products: state.products.map(p =>
        p.id === id ? { ...p, ...updates } : p
      )
    }));
  }

  deleteProduct(id: number) {
    this.state.update(state => ({
      ...state,
      products: state.products.filter(p => p.id !== id)
    }));
  }

  // Reset state
  reset() {
    this.state.set({
      products: [],
      loading: false,
      error: null,
      selectedCategory: null
    });
  }

  private async fetchProductsFromAPI(): Promise<Product[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return [
      { id: 1, name: 'Laptop', price: 999, category: 'Electronics', inStock: true },
      { id: 2, name: 'Desk', price: 299, category: 'Furniture', inStock: true },
      { id: 3, name: 'Chair', price: 199, category: 'Furniture', inStock: false },
      { id: 4, name: 'Monitor', price: 399, category: 'Electronics', inStock: true }
    ];
  }
}

// Using the store in a component
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="product-list">
      <h2>Products</h2>
      
      <!-- Loading state -->
      @if (store.loading()) {
        <div class="loading">Loading products...</div>
      }
      
      <!-- Error state -->
      @if (store.error()) {
        <div class="error">{{ store.error() }}</div>
      }
      
      <!-- Category filter -->
      <div class="filters">
        <button (click)="store.setCategory(null)"
                [class.active]="!store.selectedCategory()">
          All
        </button>
        @for (category of store.categories(); track category) {
          <button (click)="store.setCategory(category)"
                  [class.active]="store.selectedCategory() === category">
            {{ category }}
          </button>
        }
      </div>
      
      <!-- Statistics -->
      <div class="stats">
        <span>Total: {{ store.totalProducts() }}</span>
        <span>In Stock: {{ store.inStockCount() }}</span>
        <span>Avg Price: \${{ store.averagePrice().toFixed(2) }}</span>
      </div>
      
      <!-- Products -->
      <div class="products">
        @for (product of store.filteredProducts(); track product.id) {
          <div class="product" [class.out-of-stock]="!product.inStock">
            <h3>{{ product.name }}</h3>
            <p>\${{ product.price }}</p>
            <p>{{ product.category }}</p>
            <p>{{ product.inStock ? 'In Stock' : 'Out of Stock' }}</p>
            <button (click)="store.deleteProduct(product.id)">Delete</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters button {
      margin: 5px;
      padding: 8px 15px;
      cursor: pointer;
    }
    .filters button.active {
      background: #4CAF50;
      color: white;
    }
    .products {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 15px;
      margin-top: 20px;
    }
    .product {
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 8px;
    }
    .out-of-stock {
      opacity: 0.5;
    }
  `]
})
export class ProductListComponent {
  constructor(public store: ProductStore) {
    // Load products on component init
    this.store.loadProducts();
  }
}
```

### 2. Deep Signal Updates (Nested Objects)

```typescript
// nested-state.component.ts
import { Component, signal } from '@angular/core';

interface Address {
  street: string;
  city: string;
  zipCode: string;
}

interface UserProfile {
  name: string;
  email: string;
  address: Address;
  preferences: {
    theme: string;
    notifications: boolean;
  };
}

@Component({
  selector: 'app-nested-state',
  standalone: true,
  template: `
    <div>
      <h2>{{ profile().name }}</h2>
      <p>{{ profile().address.city }}</p>
      <button (click)="updateCity()">Update City</button>
      <button (click)="updatePreferences()">Toggle Notifications</button>
    </div>
  `
})
export class NestedStateComponent {
  profile = signal<UserProfile>({
    name: 'John Doe',
    email: 'john@example.com',
    address: {
      street: '123 Main St',
      city: 'New York',
      zipCode: '10001'
    },
    preferences: {
      theme: 'dark',
      notifications: true
    }
  });

  // METHOD 1: Update nested property with spread operator (RECOMMENDED)
  updateCity() {
    this.profile.update(current => ({
      ...current,
      address: {
        ...current.address,
        city: 'Los Angeles'
      }
    }));
  }

  // METHOD 2: Update multiple nested properties
  updatePreferences() {
    this.profile.update(current => ({
      ...current,
      preferences: {
        ...current.preferences,
        notifications: !current.preferences.notifications
      }
    }));
  }

  // METHOD 3: Using mutate (only for performance-critical cases)
  updateWithMutate() {
    this.profile.mutate(profile => {
      profile.address.city = 'Chicago';
      profile.preferences.theme = 'light';
    });
  }
}
```

### 3. Signal Composition Patterns

```typescript
// signal-composition.service.ts
import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // Base signals
  private rawData = signal<number[]>([1, 2, 3, 4, 5]);
  private filter = signal<'all' | 'even' | 'odd'>('all');
  private sortOrder = signal<'asc' | 'desc'>('asc');

  // COMPOSITION PATTERN 1: Chain multiple computed signals
  filteredData = computed(() => {
    const data = this.rawData();
    const filterType = this.filter();

    switch (filterType) {
      case 'even':
        return data.filter(n => n % 2 === 0);
      case 'odd':
        return data.filter(n => n % 2 !== 0);
      default:
        return data;
    }
  });

  sortedData = computed(() => {
    const data = [...this.filteredData()]; // Copy array
    const order = this.sortOrder();
    
    return order === 'asc' 
      ? data.sort((a, b) => a - b)
      : data.sort((a, b) => b - a);
  });

  // COMPOSITION PATTERN 2: Combine multiple signals
  statistics = computed(() => {
    const data = this.sortedData();
    
    return {
      count: data.length,
      sum: data.reduce((a, b) => a + b, 0),
      average: data.length > 0 
        ? data.reduce((a, b) => a + b, 0) / data.length 
        : 0,
      min: Math.min(...data),
      max: Math.max(...data)
    };
  });

  // Public methods
  setFilter(filter: 'all' | 'even' | 'odd') {
    this.filter.set(filter);
  }

  setSortOrder(order: 'asc' | 'desc') {
    this.sortOrder.set(order);
  }

  addNumber(num: number) {
    this.rawData.update(data => [...data, num]);
  }
}
```

### 4. Async Operations with Signals

```typescript
// async-signals.component.ts
import { Component, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';

interface User {
  id: number;
  name: string;
}

@Component({
  selector: 'app-async-signals',
  standalone: true,
  template: `
    <div>
      <h2>Async Data with Signals</h2>
      
      <!-- PATTERN 1: Manual async handling -->
      @if (loadingManual()) {
        <p>Loading users...</p>
      } @else if (errorManual()) {
        <p>Error: {{ errorManual() }}</p>
      } @else {
        @for (user of usersManual(); track user.id) {
          <p>{{ user.name }}</p>
        }
      }
      
      <button (click)="loadUsers()">Load Users</button>
      
      <hr>
      
      <!-- PATTERN 2: Using toSignal with RxJS -->
      <h3>Using toSignal</h3>
      @if (usersFromObservable(); as users) {
        @for (user of users; track user.id) {
          <p>{{ user.name }}</p>
        }
      } @else {
        <p>Loading...</p>
      }
    </div>
  `
})
export class AsyncSignalsComponent {
  // PATTERN 1: Manual async state management
  usersManual = signal<User[]>([]);
  loadingManual = signal(false);
  errorManual = signal<string | null>(null);

  // PATTERN 2: Convert Observable to Signal
  // This automatically updates when the observable emits
  private users$ = this.http.get<User[]>('/api/users');
  usersFromObservable = toSignal(this.users$, { initialValue: [] });

  constructor(private http: HttpClient) {}

  async loadUsers() {
    this.loadingManual.set(true);
    this.errorManual.set(null);

    try {
      const response = await fetch('/api/users');
      const users = await response.json();
      this.usersManual.set(users);
    } catch (error) {
      this.errorManual.set('Failed to load users');
    } finally {
      this.loadingManual.set(false);
    }
  }
}
```

---

## Real-World Production Examples

### Example 1: Advanced Todo Application

```typescript
// todo-app.component.ts
import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  dueDate?: Date;
}

type FilterType = 'all' | 'active' | 'completed';
type SortBy = 'createdAt' | 'priority' | 'dueDate';

@Component({
  selector: 'app-todo-app',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="todo-app">
      <header>
        <h1>📝 Advanced Todo App</h1>
        <div class="stats">
          <span>Total: {{ statistics().total }}</span>
          <span>Active: {{ statistics().active }}</span>
          <span>Completed: {{ statistics().completed }}</span>
          <span>Completion: {{ statistics().completionRate }}%</span>
        </div>
      </header>

      <!-- Add Todo Form -->
      <div class="add-todo">
        <input
          [(ngModel)]="newTodoTitle"
          (keyup.enter)="addTodo()"
          placeholder="What needs to be done?"
          class="todo-input"
        />
        <select [(ngModel)]="newTodoPriority">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          type="date"
          [(ngModel)]="newTodoDueDate"
          class="due-date"
        />
        <button (click)="addTodo()" class="btn-add">Add</button>
      </div>

      <!-- Filters and Sorting -->
      <div class="controls">
        <div class="filters">
          @for (filter of filters; track filter) {
            <button
              (click)="currentFilter.set(filter)"
              [class.active]="currentFilter() === filter"
            >
              {{ filter | titlecase }}
            </button>
          }
        </div>

        <div class="sort">
          <label>Sort by:</label>
          <select [(ngModel)]="sortBy" (change)="onSortChange()">
            <option value="createdAt">Created Date</option>
            <option value="priority">Priority</option>
            <option value="dueDate">Due Date</option>
          </select>
        </div>

        <button (click)="clearCompleted()" class="btn-clear">
          Clear Completed
        </button>
      </div>

      <!-- Todo List -->
      <div class="todo-list">
        @if (filteredAndSortedTodos().length === 0) {
          <p class="empty-state">
            {{ emptyStateMessage() }}
          </p>
        } @else {
          @for (todo of filteredAndSortedTodos(); track todo.id) {
            <div class="todo-item" [class.completed]="todo.completed">
              <input
                type="checkbox"
                [checked]="todo.completed"
                (change)="toggleTodo(todo.id)"
              />
              
              <div class="todo-content">
                <span class="title">{{ todo.title }}</span>
                <div class="meta">
                  <span class="priority priority-{{ todo.priority }}">
                    {{ todo.priority }}
                  </span>
                  @if (todo.dueDate) {
                    <span class="due-date" [class.overdue]="isOverdue(todo)">
                      📅 {{ formatDate(todo.dueDate) }}
                    </span>
                  }
                </div>
              </div>

              <button (click)="deleteTodo(todo.id)" class="btn-delete">
                🗑️
              </button>
            </div>
          }
        }
      </div>

      <!-- Bulk Actions -->
      @if (todos().length > 0) {
        <div class="bulk-actions">
          <button (click)="toggleAll()">
            {{ allCompleted() ? 'Uncheck' : 'Check' }} All
          </button>
          <button (click)="deleteAll()">Delete All</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .todo-app {
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    header {
      text-align: center;
      margin-bottom: 30px;
    }

    h1 {
      margin: 0 0 15px 0;
      color: #2c3e50;
    }

    .stats {
      display: flex;
      justify-content: center;
      gap: 20px;
      font-size: 14px;
      color: #7f8c8d;
    }

    .add-todo {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }

    .todo-input {
      flex: 1;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 16px;
    }

    select {
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      cursor: pointer;
    }

    .due-date {
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
    }

    .btn-add {
      padding: 12px 24px;
      background: #4CAF50;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }

    .btn-add:hover {
      background: #45a049;
    }

    .controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .filters button {
      margin-right: 10px;
      padding: 8px 16px;
      border: 2px solid transparent;
      background: white;
      border-radius: 6px;
      cursor: pointer;
    }

    .filters button.active {
      border-color: #4CAF50;
      background: #e8f5e9;
      color: #4CAF50;
    }

    .btn-clear {
      padding: 8px 16px;
      background: #f44336;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
    }

    .todo-list {
      min-height: 200px;
    }

    .todo-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 15px;
      margin-bottom: 10px;
      background: white;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      transition: all 0.3s;
    }

    .todo-item:hover {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .todo-item.completed {
      opacity: 0.6;
    }

    .todo-item.completed .title {
      text-decoration: line-through;
    }

    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      cursor: pointer;
    }

    .todo-content {
      flex: 1;
    }

    .title {
      display: block;
      font-size: 16px;
      margin-bottom: 5px;
    }

    .meta {
      display: flex;
      gap: 10px;
      font-size: 12px;
    }

    .priority {
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 600;
    }

    .priority-low {
      background: #e3f2fd;
      color: #1976d2;
    }

    .priority-medium {
      background: #fff3e0;
      color: #f57c00;
    }

    .priority-high {
      background: #ffebee;
      color: #c62828;
    }

    .due-date.overdue {
      color: #f44336;
      font-weight: 600;
    }

    .btn-delete {
      padding: 8px 12px;
      background: transparent;
      border: none;
      cursor: pointer;
      font-size: 18px;
    }

    .btn-delete:hover {
      transform: scale(1.2);
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #95a5a6;
      font-size: 18px;
    }

    .bulk-actions {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin-top: 20px;
      padding-top: 20px;
      border-top: 2px solid #e0e0e0;
    }

    .bulk-actions button {
      padding: 10px 20px;
      border: 2px solid #e0e0e0;
      background: white;
      border-radius: 6px;
      cursor: pointer;
    }

    .bulk-actions button:hover {
      background: #f8f9fa;
    }
  `]
})
export class TodoAppComponent {
  // State signals
  private todos = signal<Todo[]>([]);
  private currentFilter = signal<FilterType>('all');
  private sortBy = signal<SortBy>('createdAt');

  // Form state (could also be signals)
  newTodoTitle = '';
  newTodoPriority: 'low' | 'medium' | 'high' = 'medium';
  newTodoDueDate = '';

  // Constants
  filters: FilterType[] = ['all', 'active', 'completed'];

  // Computed signals
  statistics = computed(() => {
    const allTodos = this.todos();
    const total = allTodos.length;
    const completed = allTodos.filter(t => t.completed).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, active, completed, completionRate };
  });

  filteredTodos = computed(() => {
    const todos = this.todos();
    const filter = this.currentFilter();

    switch (filter) {
      case 'active':
        return todos.filter(t => !t.completed);
      case 'completed':
        return todos.filter(t => t.completed);
      default:
        return todos;
    }
  });

  filteredAndSortedTodos = computed(() => {
    const todos = [...this.filteredTodos()];
    const sortBy = this.sortBy();

    return todos.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        
        case 'dueDate':
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        
        case 'createdAt':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  });

  allCompleted = computed(() => {
    const todos = this.todos();
    return todos.length > 0 && todos.every(t => t.completed);
  });

  emptyStateMessage = computed(() => {
    const filter = this.currentFilter();
    switch (filter) {
      case 'active':
        return '🎉 No active todos! Time to relax or add new ones.';
      case 'completed':
        return '📝 No completed todos yet. Start checking them off!';
      default:
        return '✨ No todos yet. Add your first task above!';
    }
  });

  constructor() {
    // Load todos from localStorage on init
    this.loadFromStorage();

    // Save to localStorage whenever todos change
    effect(() => {
      const todos = this.todos();
      localStorage.setItem('todos', JSON.stringify(todos));
    });

    // Log statistics changes (for debugging/analytics)
    effect(() => {
      const stats = this.statistics();
      console.log('Todo Statistics:', stats);
    });
  }

  // Actions
  addTodo() {
    const title = this.newTodoTitle.trim();
    if (!title) return;

    const newTodo: Todo = {
      id: Date.now(),
      title,
      completed: false,
      priority: this.newTodoPriority,
      createdAt: new Date(),
      dueDate: this.newTodoDueDate ? new Date(this.newTodoDueDate) : undefined
    };

    this.todos.update(todos => [...todos, newTodo]);

    // Reset form
    this.newTodoTitle = '';
    this.newTodoPriority = 'medium';
    this.newTodoDueDate = '';
  }

  toggleTodo(id: number) {
    this.todos.update(todos =>
      todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  deleteTodo(id: number) {
    this.todos.update(todos => todos.filter(todo => todo.id !== id));
  }

  clearCompleted() {
    this.todos.update(todos => todos.filter(todo => !todo.completed));
  }

  toggleAll() {
    const allCompleted = this.allCompleted();
    this.todos.update(todos =>
      todos.map(todo => ({ ...todo, completed: !allCompleted }))
    );
  }

  deleteAll() {
    if (confirm('Delete all todos?')) {
      this.todos.set([]);
    }
  }

  onSortChange() {
    // Sorting is handled by computed signal
    // This is just for any additional logic if needed
  }

  // Helper methods
  isOverdue(todo: Todo): boolean {
    if (!todo.dueDate || todo.completed) return false;
    return new Date(todo.dueDate) < new Date();
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  private loadFromStorage() {
    const saved = localStorage.getItem('todos');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert date strings back to Date objects
        const todos = parsed.map((t: any) => ({
          ...t,
          createdAt: new Date(t.createdAt),
          dueDate: t.dueDate ? new Date(t.dueDate) : undefined
        }));
        this.todos.set(todos);
      } catch (error) {
        console.error('Failed to load todos from storage');
      }
    }
  }
}
```

### Example 2: Real-time Search with Debouncing

```typescript
// search-component.ts
import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface SearchResult {
  id: number;
  title: string;
  description: string;
  category: string;
}

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-container">
      <div class="search-box">
        <input
          [(ngModel)]="searchQuery"
          (input)="onSearchInput()"
          placeholder="Search products..."
          class="search-input"
        />
        
        @if (isSearching()) {
          <span class="spinner">🔄</span>
        }
      </div>

      <div class="filters">
        <label>Category:</label>
        @for (category of categories; track category) {
          <button
            (click)="selectedCategory.set(category)"
            [class.active]="selectedCategory() === category"
          >
            {{ category }}
          </button>
        }
      </div>

      <div class="results-info">
        <p>Found {{ filteredResults().length }} results</p>
        @if (searchQuery) {
          <p class="query">Searching for: "{{ searchQuery }}"</p>
        }
      </div>

      <div class="results">
        @if (filteredResults().length === 0 && !isSearching()) {
          <p class="no-results">No results found</p>
        } @else {
          @for (result of filteredResults(); track result.id) {
            <div class="result-item">
              <h3>{{ highlightText(result.title) }}</h3>
              <p>{{ result.description }}</p>
              <span class="category">{{ result.category }}</span>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .search-container {
      max-width: 800px;
      margin: 20px auto;
      padding: 20px;
    }

    .search-box {
      position: relative;
      margin-bottom: 20px;
    }

    .search-input {
      width: 100%;
      padding: 15px;
      font-size: 16px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
    }

    .spinner {
      position: absolute;
      right: 15px;
      top: 50%;
      transform: translateY(-50%);
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: translateY(-50%) rotate(360deg); }
    }

    .filters {
      margin-bottom: 20px;
    }

    .filters button {
      margin: 5px;
      padding: 8px 16px;
      border: 2px solid #e0e0e0;
      background: white;
      border-radius: 6px;
      cursor: pointer;
    }

    .filters button.active {
      border-color: #4CAF50;
      background: #e8f5e9;
    }

    .result-item {
      padding: 15px;
      margin-bottom: 10px;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
    }

    .category {
      display: inline-block;
      padding: 4px 8px;
      background: #e3f2fd;
      border-radius: 4px;
      font-size: 12px;
    }

    .no-results {
      text-align: center;
      padding: 40px;
      color: #999;
    }
  `]
})
export class SearchComponent {
  // Signals
  searchQuery = '';
  private debouncedQuery = signal('');
  selectedCategory = signal('All');
  isSearching = signal(false);
  private allResults = signal<SearchResult[]>([]);

  categories = ['All', 'Electronics', 'Books', 'Clothing', 'Food'];

  // Debounce timer
  private searchTimeout: any;

  // Computed signals
  filteredResults = computed(() => {
    const query = this.debouncedQuery().toLowerCase();
    const category = this.selectedCategory();
    let results = this.allResults();

    // Filter by category
    if (category !== 'All') {
      results = results.filter(r => r.category === category);
    }

    // Filter by search query
    if (query) {
      results = results.filter(r =>
        r.title.toLowerCase().includes(query) ||
        r.description.toLowerCase().includes(query)
      );
    }

    return results;
  });

  constructor() {
    // Load initial data
    this.loadResults();

    // Effect to perform search when debounced query changes
    effect(() => {
      const query = this.debouncedQuery();
      if (query) {
        this.performSearch(query);
      }
    });
  }

  onSearchInput() {
    // Clear previous timeout
    clearTimeout(this.searchTimeout);

    // Show loading state
    this.isSearching.set(true);

    // Debounce: wait 500ms after user stops typing
    this.searchTimeout = setTimeout(() => {
      this.debouncedQuery.set(this.searchQuery);
      this.isSearching.set(false);
    }, 500);
  }

  private async performSearch(query: string) {
    console.log('Searching for:', query);
    // In real app, make API call here
    // For now, filtering happens in computed signal
  }

  private loadResults() {
    // Simulate loading data
    this.allResults.set([
      { id: 1, title: 'Laptop Pro', description: 'High-performance laptop', category: 'Electronics' },
      { id: 2, title: 'Angular Guide', description: 'Complete Angular book', category: 'Books' },
      { id: 3, title: 'T-Shirt', description: 'Cotton t-shirt', category: 'Clothing' },
      { id: 4, title: 'Smartphone', description: 'Latest smartphone', category: 'Electronics' },
      { id: 5, title: 'Cookbook', description: 'Recipes for beginners', category: 'Books' },
      { id: 6, title: 'Organic Apples', description: 'Fresh organic apples', category: 'Food' }
    ]);
  }

  highlightText(text: string): string {
    // Simple highlight (in real app, use a pipe or directive)
    const query = this.debouncedQuery();
    if (!query) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }
}
```

---

## Key Takeaways

### When to Use What

| Scenario | Solution |
|----------|----------|
| Simple state | `signal()` |
| Derived values | `computed()` |
| Side effects | `effect()` |
| Component inputs | `input()` / `input.required()` |
| Component outputs | `output()` |
| DOM queries | `viewChild()` / `viewChildren()` |
| Complex async | RxJS + `toSignal()` |
| State management | Signal-based store pattern |

### Best Practices

1. **Prefer `computed()` over `effect()` for derived state**
   - Computed is for calculations
   - Effect is for side effects

2. **Keep signals focused**
   - One piece of state per signal
   - Compose with computed signals

3. **Use immutable updates**
   - Prefer `update()` with spread operators
   - Avoid `mutate()` unless performance-critical

4. **Leverage TypeScript**
   - Define interfaces for complex state
   - Use proper typing for signals

5. **Effects cleanup**
   - Use `onCleanup` for subscriptions
   - Destroy effects when appropriate

6. **Don't overuse signals**
   - Use RxJS for complex async operations
   - Use signals for reactive state management

---

## Migration from RxJS

```typescript
// BEFORE (RxJS)
export class OldComponent {
  private countSubject = new BehaviorSubject(0);
  count$ = this.countSubject.asObservable();
  
  doubled$ = this.count$.pipe(
    map(count => count * 2)
  );
  
  increment() {
    this.countSubject.next(this.countSubject.value + 1);
  }
}

// AFTER (Signals)
export class NewComponent {
  count = signal(0);
  doubled = computed(() => this.count() * 2);
  
  increment() {
    this.count.update(c => c + 1);
  }
}
```

---

## Conclusion

Angular Signals provide a powerful, performant, and intuitive way to manage reactive state. Start with the basics and gradually adopt advanced patterns as needed. The key is understanding:

- **What**: Signals are reactive containers
- **Why**: Better performance and simpler code
- **When**: For state management, derived values, and reactive UI
- **How**: Use `signal()`, `computed()`, and `effect()` appropriately

Happy coding with Angular Signals! 🚀
