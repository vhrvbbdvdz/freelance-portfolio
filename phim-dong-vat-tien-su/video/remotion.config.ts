/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Máy chủ đám mây không tải được Chrome của Remotion: dùng bản headless-shell có sẵn nếu có.
import { existsSync } from "node:fs";
const shell = "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(shell)) Config.setBrowserExecutable(shell);
