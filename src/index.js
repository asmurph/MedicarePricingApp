import styles from "./styles.css";
import { startApp } from "./app";

const style = document.createElement("style");
style.textContent = styles;
document.head.appendChild(style);

startApp(document.getElementById("app"));