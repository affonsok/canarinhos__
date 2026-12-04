import { createTheme, type MantineColorsTuple } from "@mantine/core";

const dasherPrimary: MantineColorsTuple = [
  "#e6faf2",
  "#c8fad6",
  "#98f0b8",
  "#5be49b",
  "#27cf83",
  "#00a76f", // brand
  "#008f5f",
  "#007867",
  "#006055",
  "#004b50",
];

const canarinhosBlue: MantineColorsTuple = [
  "#edf4fb",
  "#d8e7f6",
  "#accdef",
  "#7cb2e8",
  "#549ae1",
  "#398add",
  "#287ddb",
  "#1e3a5f",
  "#162c4a",
  "#0e1e34",
];

const canarinhosGold: MantineColorsTuple = [
  "#fef9e8",
  "#fdf1cb",
  "#fbe298",
  "#f8d160",
  "#f6c332",
  "#c9a227",
  "#a98418",
  "#856412",
  "#62470e",
  "#442f08",
];

export const theme = createTheme({
  colors: {
    dasherPrimary,
    canarinhosBlue,
    canarinhosGold,
  },
  primaryColor: "dasherPrimary",
  primaryShade: { light: 5, dark: 5 },
  defaultRadius: "md",
  fontFamily: "var(--font-public-sans), system-ui, sans-serif",
});
