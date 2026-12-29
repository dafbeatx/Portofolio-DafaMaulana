function serializeTimelineModule({ title, tabLabel, exportName, list }) {
  const header = `/**
 * ${title}
 *
 * File ini diisi otomatis melalui halaman /#/admin (tab ${tabLabel}).
 */

`;
  return `${header}export const ${exportName} = ${JSON.stringify(list, null, 2)};\n`;
}

export function serializeEducationModule(list) {
  return serializeTimelineModule({
    title: 'DAFTAR RIWAYAT PENDIDIKAN',
    tabLabel: 'Pendidikan',
    exportName: 'educationList',
    list,
  });
}

export function serializeOrganizationsModule(list) {
  return serializeTimelineModule({
    title: 'DAFTAR PENGALAMAN ORGANISASI',
    tabLabel: 'Organisasi',
    exportName: 'organizationList',
    list,
  });
}

export function serializeWorkHistoryModule(list) {
  return serializeTimelineModule({
    title: 'DAFTAR RIWAYAT PEKERJAAN',
    tabLabel: 'Pekerjaan',
    exportName: 'workHistoryList',
    list,
  });
}
