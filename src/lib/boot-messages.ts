export interface BootLine {
  kind: "command" | "output";
  text: string;
  status?: "OK" | "ACTIVE";
}

export const BOOT_LINES: BootLine[] = [
  { kind: "command", text: "sudo init robotOS" },
  { kind: "output", text: "Kernel loaded", status: "OK" },
  { kind: "output", text: "Memory allocation: 640K", status: "OK" },
  { kind: "output", text: "Pixel drivers initialized", status: "OK" },
  { kind: "output", text: "Bypassing modern standards", status: "OK" },
  { kind: "command", text: "cat /dev/nostalgia" },
  { kind: "output", text: "Found 98% pure nostalgia", status: "OK" },
  { kind: "command", text: "ls /home/robot" },
  { kind: "output", text: "memories  dreams  pixelart" },
  { kind: "command", text: "whoami" },
  { kind: "output", text: "robot@robotos" },
  { kind: "output", text: "System consciousness", status: "ACTIVE" },
  { kind: "output", text: "System is alive!" },
];
