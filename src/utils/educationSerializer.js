export function serializeEducationModule(list) {
  const header = `/**
 * DAFTAR RIWAYAT PENDIDIKAN
 *
 * File ini diisi otomatis melalui halaman /#/admin (tab Pendidikan).
 */

`;
  return `${header}export const educationList = ${JSON.stringify(list, null, 2)};\n`;
}
