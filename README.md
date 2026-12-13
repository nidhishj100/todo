# Taskly — Interactive To-Do List

A clean, responsive to-do list built with **HTML, CSS and vanilla JavaScript**. Tasks are saved in the browser with `localStorage`, so they remain available after a page refresh.

## Live demo

After deploying, add your Vercel URL here.

## Features

- Add tasks using the Add button or Enter key
- Mark tasks as complete or active
- Edit a task by double-clicking its text
  - Press **Enter** to save an edit
  - Press **Escape** to cancel an edit
- Delete individual tasks
- Filter by All, Active and Done
- View remaining tasks and completion percentage
- Clear all completed tasks
- Switch between light and dark themes
- Save tasks, selected filter and theme in browser localStorage
- Responsive layout for desktop, tablet and mobile
- Handles invalid or corrupted localStorage data without crashing

## Project structure

```text
taskly/
├── index.html
├── style.css
├── app.js
├── README.md
└── vercel.json
```

## Run locally

1. Download or clone this repository.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the **Live Server** extension.

No npm install or build command is required.

## Deploy with GitHub and Vercel

### 1. Upload the project to GitHub

1. Sign in to [GitHub](https://github.com/).
2. Create a new repository, for example `taskly-todo-list`.
3. Keep the repository public if you want to share the source code easily.
4. Upload `index.html`, `style.css`, `app.js`, `README.md` and `vercel.json` to the repository's root folder.
5. Commit the files.

You can also upload the ZIP's extracted files using **Add file → Upload files**.

### 2. Deploy on Vercel

1. Sign in to [Vercel](https://vercel.com/) using your GitHub account.
2. Select **Add New → Project**.
3. Import your `taskly-todo-list` GitHub repository.
4. For this plain HTML/CSS/JavaScript project, use these settings:
   - **Framework Preset:** Other
   - **Root Directory:** `./`
   - **Build Command:** leave empty
   - **Output Directory:** leave empty or use `./`
   - **Install Command:** leave empty
5. Select **Deploy**.
6. When deployment finishes, open the Vercel URL to test your website.

Vercel can redeploy the site automatically whenever you push changes to the connected GitHub repository.

## How localStorage works

The application keeps all tasks in one JavaScript array. Each task has this structure:

```js
{ id: 1, text: "Finish project", done: false }
```

When a task is added, edited, completed or deleted, `saveTasks()` converts the array into JSON using `JSON.stringify()` and stores it under the `tasks` key in `localStorage`.

When the page opens, `loadTasks()` reads the saved text and converts it back into JavaScript data using `JSON.parse()` inside a `try/catch` block. If the saved data is missing, invalid or corrupted, the application safely starts with an empty task list.

The selected filter and theme are stored separately. Task text is inserted into the page with `textContent`, not `innerHTML`, to avoid treating user-entered text as HTML.

## Important note about storage

`localStorage` is browser- and device-specific. Tasks saved on one browser/device are not automatically synced to another device. Clearing the browser's site data can also remove locally saved tasks. This project does not use a backend or user accounts.

## Project requirements covered

- DOM manipulation with JavaScript
- Event listeners for clicks, form submission and keyboard actions
- A single array to manage task state
- Add, complete and delete task actions
- `localStorage` persistence using JSON
- Safe loading with `try/catch`
- Remaining-task counter
- All / Active / Done filters
- Clear completed tasks
- Completed-task line-through styling

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage
- Vercel (deployment)
