# Field Task Manager (Mobile Productivity App)

A production-ready, offline-first mobile application built with React Native, Expo, and TypeScript for field workers operating in environments with intermittent or no network connectivity.

---

## Candidate Code
```text
SA-RN-4837
```

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Tech Stack](#3-tech-stack)
4. [Architecture](#4-architecture)
5. [Installation](#5-installation)
6. [Running React Native Application](#6-running-react-native-application)
7. [Running Mock Server](#7-running-mock-server)
8. [Building APK](#8-building-apk)
9. [Notification Setup](#9-notification-setup)
10. [Offline-First Strategy](#10-offline-first-strategy)
11. [Synchronization Strategy](#11-synchronization-strategy)
12. [Map & Location Implementation](#12-map--location-implementation)
13. [Storage Implementation](#13-storage-implementation)
14. [State Management](#14-state-management)
15. [Known Limitations](#15-known-limitations)
16. [Candidate Code Verification](#16-candidate-code-verification)

---

## 1. Project Overview
Field Task Manager is designed for off-site technicians, inspectors, and mobile field operators. It provides a comprehensive workflow to create, inspect, edit, track, and complete work tasks. Every user action is saved immediately to local storage and recorded in an immutable audit history log. When internet connectivity is available, changes are automatically pushed to and pulled from a RESTful backend using a resilient Last-Write-Wins synchronization protocol.

---

## 2. Features
- **Task Management (CRUD)**:
  - Create new tasks with title, description, due date/time, location address, precise geographic coordinates, and photo attachments.
  - Per-field inline validation with specific error messages.
  - Edit all task fields at any time.
  - Delete tasks with confirmation dialogs.
- **Workflow & Status Transitions**:
  - Validated lifecycle: `NEW` $\to$ `IN_PROGRESS` $\to$ `COMPLETED` / `CANCELLED` (with re-open support).
  - Dedicated `TaskStatusPicker` with immediate state transitions.
  - Visual status badges color-coded for fast scanning.
- **Audit & Activity History**:
  - Persistent timeline logging all actions: task creation, field edits, status changes, photo additions/removals, deletions, and sync cycles.
  - Filterable by task on the Task Details screen or browsable globally on the History tab.
- **Photo Attachments**:
  - Image selection from Camera or Photo Library.
  - Local permanent file caching in application document storage so attachments survive cache cleans and app restarts.
  - Full-screen high-resolution image preview modal.
  - Remove/delete attachments with cleanup of disk files.
- **Interactive Geographic Map**:
  - Dedicated Map tab displaying all tasks as color-coded pins reflecting their status.
  - Tap markers to open interactive preview callouts or bottom detail sheets.
  - Deep-link navigation from map callout directly to the Task Details screen.
  - Resilient coordinate validation preventing map rendering crashes.
- **Local Push Notifications**:
  - Scheduled push reminders 30 minutes before task deadlines.
  - Immediate fallback alert for tasks due in less than 30 minutes.
  - Debug / Demo Mode: trigger a test notification in 30 seconds for live video verification.
  - Granular notification channels configured for Android 8+.
- **Complete Theming**:
  - Dark, Light, and System modes with persistent preference storage.
  - High-contrast, accessible palettes styled across all screens and modals.
- **Offline-First & REST Synchronization**:
  - Local single source of truth (`AsyncStorage`).
  - Real-time connectivity detection with top-bar offline indicators and sync status badges (`SYNCED`, `PENDING`, `FAILED`).
  - Last-Write-Wins conflict resolution algorithm.

---

## 3. Tech Stack
- **Framework**: React Native 0.86.3, Expo SDK 57
- **Language**: TypeScript 6.0 (Strict mode enabled)
- **Navigation**: React Navigation v7 (`@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/native-stack`)
- **Local Persistence**: `@react-native-async-storage/async-storage`
- **File System & Media**: `expo-file-system`, `expo-image-picker`
- **Notifications**: `expo-notifications`
- **Map Engine**: `react-native-maps`
- **Network Monitoring**: `@react-native-community/netinfo`
- **Icons**: `@expo/vector-icons` (Ionicons)
- **Mock REST Server**: `json-server` (with health check and custom logging)
- **Unit Testing**: Jest, `ts-jest`

---

## 4. Architecture
The application follows clean architecture principles with distinct separation of concerns:

```text
src/
├── api/                   # Network transport and REST endpoint bindings
│   ├── client.ts          # Resilient fetch client with timeout and health check
│   └── taskApi.ts         # Tasks and history REST operations
├── components/            # Reusable UI presentation layer
│   ├── common/            # AppButton, AppInput, StatusBadge, SyncBadge, EmptyState, ConfirmDialog, OfflineBanner, ScreenContainer
│   └── tasks/             # TaskCard, TaskFilterBar, TaskStatusPicker, AttachmentPicker
├── hooks/                 # Custom reusable hooks (useNetworkStatus, useTasks, useTheme, useHistory)
├── map/                   # Interactive map rendering and callouts
│   └── TaskMapView.tsx
├── navigation/            # Bottom tabs and native stack routers
│   ├── AppNavigator.tsx
│   ├── BottomTabNavigator.tsx
│   ├── TaskStackNavigator.tsx
│   └── types.ts
├── notifications/         # Local reminder scheduling, channels, and demo mode
│   └── notificationService.ts
├── screens/               # Main screen views
│   ├── tasks/             # TaskListScreen, TaskDetailScreen, CreateTaskScreen, EditTaskScreen
│   ├── map/               # MapScreen
│   ├── history/           # HistoryScreen
│   └── settings/          # SettingsScreen
├── services/              # Pure business logic and orchestration
│   ├── historyService.ts  # Audit event generator
│   └── syncService.ts     # Two-way sync engine with Last-Write-Wins
├── state/                 # React Context providers for global reactive state
│   ├── HistoryContext.tsx
│   ├── TaskContext.tsx
│   └── ThemeContext.tsx
├── storage/               # Low-level persistent storage adapters
│   ├── asyncStorage.ts    # Typed storage wrappers
│   └── keys.ts            # Storage key constants
├── theme/                 # Palettes, typography, spacing, and elevations
│   ├── colors.ts
│   ├── spacing.ts
│   └── typography.ts
├── types/                 # Pure TypeScript domain models and contracts
│   ├── history.ts
│   ├── task.ts
│   └── theme.ts
└── utils/                 # Validation, file management, and date calculations
    ├── dateUtils.ts
    ├── fileUtils.ts
    └── validation.ts
```

---

## 5. Installation

### Prerequisites
- Node.js >= 18 (Node.js 20 or 24 recommended)
- npm or yarn

### Steps
1. Clone or extract the repository:
   ```bash
   cd "a:/Projects/Тестовое"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify TypeScript compilation:
   ```bash
   npm run typecheck
   ```
4. Run automated test suites:
   ```bash
   npm test
   ```

---

## 6. Running React Native Application

Start the Expo development server:
```bash
npm start
```

- Press `a` in the terminal to open on a connected Android device or Android Emulator.
- Press `w` to run in web browser mode.
- Scan the QR code with the Expo Go app on an Android phone.

---

## 7. Running Mock Server

The mock REST server runs on Node.js using `json-server`. It serves the REST endpoints and tracks database mutations in `mock-server/db.json`.

### Start Server
```bash
npm run server
```

- **Local Address**: `http://localhost:3000`
- **Android Emulator Address**: `http://10.0.2.2:3000`
- **Endpoints**:
  - `GET /tasks` - Fetch all tasks
  - `POST /tasks` - Create task
  - `PUT /tasks/:id` - Update task
  - `DELETE /tasks/:id` - Delete task
  - `GET /health` - Health check status (`{"status":"ok"}`)

> [!NOTE]
> On the Settings screen of the mobile app, you can view, change, and ping the configured server URL. For Android Emulators, use `http://10.0.2.2:3000`. For physical devices on the same Wi-Fi, use your computer's local IP (e.g. `http://192.168.1.100:3000`).

---

## 8. Building APK

### Prebuild / Native Export
To build a production standalone Android package (APK / AAB), you can use EAS CLI (Expo Application Services) or standard Gradle prebuild:

1. **Install EAS CLI** (if not already installed):
   ```bash
   npm install -g eas-cli
   ```
2. **Configure EAS Build**:
   ```bash
   eas build:configure
   ```
3. **Build APK directly for testing**:
   In `eas.json`, configure the preview profile:
   ```json
   {
     "build": {
       "preview": {
         "android": {
           "buildType": "apk"
         }
       }
     }
   }
   ```
   Then trigger the build:
   ```bash
   eas build -p android --profile preview
   ```
4. **Local Native Build with Gradle**:
   Generate the native Android project:
   ```bash
   npx expo prebuild --platform android
   ```
   Then assemble the release APK:
   ```bash
   cd android && ./gradlew assembleRelease
   ```
   The generated APK will be located at:
   `android/app/build/outputs/apk/release/app-release.apk`

---

## 9. Notification Setup

Notifications are managed through `NotificationService` (`src/notifications/notificationService.ts`):

1. **Task Deadlines**:
   - For every created or edited task, a reminder is calculated for $t_{\text{reminder}} = t_{\text{due}} - 30\text{ minutes}$.
   - If $t_{\text{reminder}} > \text{now}$, the notification is scheduled normally.
   - If remaining time is $\le 30$ minutes, a fallback alert is scheduled 5 seconds from the current time.
   - When a task is marked `COMPLETED` or `CANCELLED`, its scheduled reminder is automatically removed.
2. **Demo Mode (For Video Proof)**:
   - On the **Settings** screen, tap **"Test Demo (30s)"**.
   - A local notification will trigger in 30 seconds with sound, heads-up banner, and vibration.
3. **Android Channels**:
   - `task-reminders`: High-importance channel with sound and vibration for task deadlines.
   - `demo-notifications`: Max-importance channel for demo testing.

---

## 10. Offline-First Strategy
The application guarantees that no field worker is blocked by lack of connectivity:
1. **Local Single Source of Truth**:
   - All creates, updates, and deletes write to `AsyncStorage` first.
   - UI reflects mutations immediately without waiting for server acknowledgments.
2. **Sync Status Field**:
   - Every task maintains a `syncStatus` attribute:
     - `PENDING`: Saved locally, awaiting push to mock server.
     - `SYNCED`: Successfully acknowledged by mock server.
     - `FAILED`: Server unreachable or network error during sync attempt.
3. **Deletion Queue**:
   - Deleted task IDs are retained in `@field_tasks_v1_deleted_queue` until the remote server acknowledges their deletion.
4. **Banner & Badges**:
   - When offline, a red banner appears: *"Offline Mode — changes saved locally"*.
   - When changes are pending, an amber bar offers one-tap manual sync.

---

## 11. Synchronization Strategy
The synchronization engine (`SyncService`) uses a deterministic **Last-Write-Wins** policy:

1. **Connectivity Check**:
   - Verifies active internet connectivity via `NetInfo` and pings `/health` on the REST server.
2. **Push Deletions**:
   - Sends `DELETE /tasks/:id` for each ID in the deleted queue.
3. **Push Pending Modifications & Creates**:
   - For each task with `syncStatus: PENDING`:
     - If it does not exist on the server, issue `POST /tasks`.
     - If it exists on the server, compare timestamps:
       - If $\text{local.updatedAt} \ge \text{remote.updatedAt}$, send `PUT /tasks/:id`.
       - If $\text{remote.updatedAt} > \text{local.updatedAt}$, accept the remote version.
4. **Pull Remote Additions & Updates**:
   - For each remote task:
     - If not present locally and not in the deleted queue, insert into local database as `SYNCED`.
     - If present locally and remote timestamp is newer, overwrite local record.
5. **Audit Event Generation**:
   - Logs `SYNC_STARTED`, `SYNC_COMPLETED`, or `SYNC_FAILED` in the history audit log.

---

## 12. Map & Location Implementation
- Built with `react-native-maps` inside `src/map/TaskMapView.tsx` and `src/screens/map/MapScreen.tsx`.
- **Coordinate Validation**: Validates that latitude is within $[-90, 90]$ and longitude within $[-180, 180]$.
- **Pins & Badges**: Each task marker is tinted with its status color (Blue for New, Amber for In Progress, Green for Completed, Gray for Cancelled).
- **Interactive Callout**: Tapping a pin reveals a floating preview card with task details and an arrow button navigating directly into `TaskDetails`.
- **Fault-Tolerant**: Works gracefully without crashing if coordinates are missing or invalid.

---

## 13. Storage Implementation
- Storage is managed by `AppStorage` (`src/storage/asyncStorage.ts`) wrapping `@react-native-async-storage/async-storage`:
  - `@field_tasks_v1_tasks`: Array of `Task` objects.
  - `@field_tasks_v1_history`: Array of `HistoryItem` objects (capped at 500 items).
  - `@field_tasks_v1_theme_mode`: User theme preference (`light`, `dark`, `system`).
  - `@field_tasks_v1_server_url`: Configurable mock server URL.
  - `@field_tasks_v1_deleted_queue`: Pending deletion IDs.
- Attachments are stored as persistent files in `FileSystem.documentDirectory + 'task_attachments/'`.

---

## 14. State Management
- Built with React Context API and custom hooks:
  - `TaskContext`: Manages task collections, active filters, search queries, CRUD operations, and sync orchestration.
  - `HistoryContext`: Manages chronological audit events.
  - `ThemeContext`: Manages active color tokens and theme switches.
- Exposes clean custom hooks: `useTasks()`, `useHistory()`, `useTheme()`, `useNetworkStatus()`.

---

## 15. Known Limitations
- Background periodic sync when the app is terminated requires native background fetch modules (e.g. `expo-background-fetch`). In this release, sync runs in the foreground on app launch, upon reconnect, and on pull-to-refresh.
- Google Maps on physical Android release builds requires an API key in `app.json` (`android.config.googleMaps.apiKey`). The default OpenStreetMap/native provider is used during development.

---

## 16. Candidate Code Verification
The required candidate code is embedded in the **Settings / About** screen of the mobile application and recorded below:

```text
SA-RN-4837
```
