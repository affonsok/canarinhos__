import { Container, Group, Text, Box } from "@mantine/core";
import { IconMusic } from "@tabler/icons-react";
import Link from "next/link";

export function Footer({
  hidePublicLinks = false,
}: {
  hidePublicLinks?: boolean;
} = {}) {
  return (
    <Box
      component="footer"
      className="border-t border-dashed border-[#dfe3e8] dark:border-[#2d3741] bg-white dark:bg-[#1c252e]"
      py="xl"
      mt="auto"
    >
      <Container size="lg">
        <Group justify="space-between" align="center">
          <Group gap="xs">
            <Box
              style={{
                backgroundColor: "#00a76f",
                color: "#ffffff",
                borderRadius: "8px",
                padding: "5px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <IconMusic size={18} stroke={2.5} />
            </Box>
            <Text fw={700} size="sm" className="text-[#1c252e] dark:text-white">
              Canarinhos — Canto Coral & Tradição
            </Text>
          </Group>

          {!hidePublicLinks && (
            <Group gap="lg">
              <Link
                href="/#historia"
                className="text-[13px] text-[#637381] dark:text-[#919eab] hover:text-[#00a76f]"
              >
                História
              </Link>
              <Link
                href="/#atividades"
                className="text-[13px] text-[#637381] dark:text-[#919eab] hover:text-[#00a76f]"
              >
                Atividades
              </Link>
              <Link
                href="/login"
                className="text-[13px] font-semibold text-[#00a76f] hover:text-[#007867]"
              >
                Acesso Aluno
              </Link>
            </Group>
          )}
        </Group>

        <Text ta="center" size="xs" c="dimmed" mt="md">
          © {new Date().getFullYear()} Canarinhos. Todos os direitos reservados.
        </Text>
      </Container>
    </Box>
  );
}
