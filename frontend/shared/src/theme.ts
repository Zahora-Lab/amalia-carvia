import type { ThemeConfig } from 'antd'

/**
 * Tema de Ant Design (única librería de componentes). Cada proyecto ajusta aquí sus tokens
 * de marca; para estilos propios usa CSS Modules, nunca otra librería de componentes.
 *
 * Valores tomados de los tokens del diseño (`frontend/site/src/styles/tokens.css`): primario
 * violeta, acento amarillo y superficies malva claro.
 */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#521073',
    colorLink: '#521073',
    // Fondos claros del primario: los derivados automáticos salen grisáceos con este violeta.
    colorPrimaryBg: '#f6d9ff',
    colorPrimaryBgHover: '#e8b3ff',
    colorInfoBg: '#f7eaf8',
    colorInfoBorder: '#d0c2d1',
    colorError: '#ba1a1a',
    colorInfo: '#521073',
    colorWarning: '#7d5800',
    colorText: '#201923',
    colorTextSecondary: '#4d4450',
    colorBorder: '#d0c2d1',
    colorBgContainer: '#ffffff',
    colorBgLayout: '#fff7fc',
    borderRadius: 8,
    controlHeight: 44,
    fontSize: 15,
    fontFamily: "'Plus Jakarta Sans Variable', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  components: {
    Input: { colorBgContainer: '#f7eaf8', activeBg: '#ffffff', hoverBg: '#f2e4f2' },
    Select: { colorBgContainer: '#f7eaf8' },
    Modal: { titleColor: '#521073' },
    Form: { labelColor: '#4d4450', labelFontSize: 13, verticalLabelPadding: '0 0 4px' },
  },
}
