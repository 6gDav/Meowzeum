# Meowzeum

<p align="center">
    <img src="./docs/cat.ico" alt="Meowzeum Logo" width="200">
</p>

This is a special place for cat lovers, built for sharing cat photos and providing helpful cat information for everyone. 

Click here 👉 [to navigate to user features](#forusers) <br>
Click here 👉 [to navigate to developer features](#fordevelopers)

# 💻 About this project

Although the project was built for a university class, we strived to provide a great user experience and maintain a clean, well-structured codebase. We implemented key architectural patterns, such as [JWT](https://medium.com/@shivam_bathla/jwt-for-dummies-79a381244ce8)-based and session authentication. Additionally, we integrated an AI-based scanning system for cat uploads to filter out unwanted content. (*The AI was a requirement to pass the class.*)

## <a name="forusers"></a>⚡️ Core Features

This application includes several features, such as:
- 🌇 **Images** – Images are sourced from [*Imgur*](https://imgur.com/) and fetched through the [*backend*](https://github.com/6gDav/GetACat_Backend).
- 💿 **CatDetails** – Look up detailed information about specific cat breeds.
- 🛠️ **CustomAPI** – Create and customize your own version of the API.
- ✍️ **User Accounts** – Register, log in, and manage your personal profile data.
- ✉️ **Share Images** – Upload and share your cat photos with others.

## 📦 How to access

🌐 **Live Website:** [Meowzeum Web App](https://meowzeum-henna.vercel.app/)  
⚙️ **API Endpoint:** [Meowzeum API](https://meowzeum-api.onrender.com/)

## <a name="fordevelopers"></a> 🛠️ Developer Guidance

Here's a quick note on the tools and technologies we used during development.

## 🧑‍💻 Dev

Here's a quick note so you don't get lost.

To install dependencies:

```bash
bun install
```

To run Web (Frontend):

```bash
bun run dev:web
```

To run Web (Frontend):

```bash
bun run dev:api
```

This project was created using `bun init` in bun v1.4.0. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## 🆚 VCS

Clone the project:
```
git clone https://github.com/6gDav/Meowzeum.git
```

Navigate to the folder:
```
cd Meowzeum
```

> ❗️ Do not delete the *.git* folder.

### Create your own branch

Checkout from the main branch:
```
git checkout main
```

Update the code:
```
git pull origin main
```

Create your own branch: 
```
git checkout -b <your-branch-name>
```

Push changes
<hr>

Add all changes:
```
git add .
```

Create a commit with the changes:
```
git commit -m "your commit message"
```

Push the changes:
```
git push origin <your-branch-name>
```

Pull the changes:

Change to the main branch:
```
git checkout main
```

Pull the latest changes:
```
git pull origin main
```

How to make Pull Request(PR) tutorial:

Here 👉 https://www.youtube.com/watch?v=nCKdihvneS0

## 💬 Conventional Commits

| Prefix | Description |
| :--- | :---: |
| feat | New feature |
| fix | Bug fix | 
| docs | Documentation only |
| style | CSS changes and code formatting | 
| refactor | Code restructuring without adding features or fixes |
| perf | Performance optimization | 
| test | Testing |
| chore | Maintenance, dependencies, tooling, etc | 

## 🖼️ Colors 
- `#b45309` – Footer background (dark amber)
- `#d97706` – Accent / hover / divider
- `#fdf6e2` – Main text (cream)
- `#e5a965` – Secondary text & links (sand)

## 📚 Tech Stack

- **[Bun](https://bun.com/)** – the package manager and JS/TS runtime:
  - **[TanStack Start](https://tanstack.com/start/latest)** – the meta-framework for backend and frontend
    - **[TypeScript](https://www.typescriptlang.org/)** – primary programming language
    - **[Vite](https://vite.dev/)** – for fast building
    - **[React](https://react.dev/)** – for the UI
    - **[Tailwind CSS](https://tailwindcss.com/)** – styling tool
    - **[Hono](https://hono.dev/)** – used for account management and API
    - **[EmailJS](https://www.emailjs.com/)** – email sender library
    - **[Turso](https://turso.tech/)** – SQLite-based DBaaS
    - **[Zod](https://zod.dev/)** – for schema validation and shared type definitions
    - **[TensorFlow.js](https://www.tensorflow.org/js)** – for running ML models
    - **[coco-ssd](https://www.npmjs.com/package/@tensorflow-models/coco-ssd)** – a pre-trained object detection model

## 📑 Documention 

- **[System Design/Rendszer Terv (HU)](docs/1_rendszerterv.md)**
- **[Functional Specification/Funkcionális specifikáció (HU)](docs/2_funkcionalis%20specifikacio.md)**
- **[Test Report/Tesztelési jegyzőkönyv (HU)](docs/3_tesztelesi_jegyzokonyv.md)**
- **[BugreporBug Report/Bugreport (HU)](docs/4_Bugreport.md)**

# 🪪 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.