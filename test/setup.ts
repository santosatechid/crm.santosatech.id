import { afterEach } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register({ url: "http://localhost:3000" });

// React 19 reads this to decide whether act() warnings apply.
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// RTL captures `document` when its module loads, so it must be imported only
// after the DOM globals exist (platform-initialization boundary).
const { cleanup } = await import("@testing-library/react");

afterEach(() => cleanup());
