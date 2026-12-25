import {homeDir} from "node-os";
import path from "node:path";

export const HOME_DIR_PATH = homeDir();
export const CONFIG_DIR_PATH = path.join(HOME_DIR_PATH, "quickbot");   
export const CONFIG_FILE_PATH = path.join(CONFIG_DIR_PATH, "config.json");
