# @rozenite/axios-mokku

🔌 **Axios + React Native DevTools plugin for API mocking**  
Mock API responses directly inside **React Native DevTools** — change response data, status code, or delay without touching your backend.  

Built as an **experimental plugin** with [Rozenite](https://rozenite.dev) - the framework that brings **plug-and-play debugging panels** to React Native DevTools.

---

## ✨ Features

- 📡 Capture all network requests made via **Axios**
- 📝 Create mock rules in DevTools:
  - Match by URL + method
  - Return custom JSON or text responses
  - Override status codes (200, 400, 404, 500, etc.)
  - Add artificial delays to simulate slow networks
- 🔄 Toggle mocks on/off without deleting
- ⚡ Works exactly like Axios — rejected promises, `.isAxiosError`, `err.response` etc. behave the same

---

## 📦 Installation


## Clone the repository:

```bash
git clone https://github.com/akshayjadhav4/rozenite-axios-mokku.git
cd rozenite-axios-mokku
```
## Install dependencies

```bash
pnpm install
```

## Dev mode

1. Start the plugin dev server / DevTools:
   
```bash
pnpm run rozenite:dev
```
2. In another terminal window, start the mobile app (Expo):

```bash
pnpm run run:app
```

## Usage

```
import React from "react";
import axios from "axios";
import { useAxiosMokkuDevTools } from "@rozenite/axios-mokku";

const api = axios.create({ baseURL: "https://jsonplaceholder.typicode.com" });

export default function App() {
  // Hook connects axios instance with DevTools plugin panel
  useAxiosMokkuDevTools(api);

  const makeGet = async () => {
    try {
      const res = await api.get("/posts/1");
      console.log("GET success:", res.data);
    } catch (err: any) {
      if (err.isAxiosError) {
        console.log("GET error:", err.response?.status, err.response?.data);
      }
    }
  };

  return (
    <button onClick={makeGet}>
      Fetch Post
    </button>
  );
}

```

### 🎛 In DevTools
1.	Open React Native DevTools → AxiosMokku panel
2.	Switch between:
    - Live Requests – shows network traffic
    - Mock Rules – manage mocks
3.	Create or edit a rule
	- URL: https://jsonplaceholder.typicode.com/posts/1
	- Method: GET
	- Status: 404
	- Body: {"error": "Not Found"}
	- Delay: 1000 (ms)

👉 Next time the app calls /posts/1, Axios will reject with:

```js
{
  isAxiosError: true,
  response: {
    status: 404,
    data: { error: "Not Found" }
  }
}
```

## 📱 Demo

![App Overview](demo/app.png)

![Demo 1](demo/demo-1.png)

![Demo 2](demo/demo-2.png)

![Demo 3](demo/demo-3.png)

![Demo 4](demo/demo-4.png)

![Demo 5](demo/demo-5.png)

![Demo 6](demo/demo-6.png)

