// Perfil moderado: aumentar la dificultad de lectura sin trampas anti-debugging
// ni transformaciones de control costosas. Solo se aplica a bundles generados.
export default {
  target: "browser-no-eval",
  compact: true,
  seed: 20261004, // Salida repetible; no es un secreto ni una clave.
  identifierNamesGenerator: "hexadecimal",
  renameGlobals: false,
  renameProperties: false, // Preservar contratos DOM, configuración y payloads.
  stringArray: true,
  stringArrayThreshold: 0.6,
  stringArrayEncoding: [], // Evitar decodificación RC4/base64 en cada acceso.
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayCallsTransform: false,
  stringArrayWrappersCount: 1,
  splitStrings: false,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  debugProtectionInterval: 0,
  disableConsoleOutput: false,
  selfDefending: false,
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
  sourceMap: false,
};
